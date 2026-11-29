import { requireApiRole } from '../../../lib/auth';
import { adminClient } from '../../../lib/supabase/admin';
import { logActivity } from '../../../lib/log';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const siteUrl = (req) => process.env.NEXT_PUBLIC_SITE_URL || `https://${req.headers.host}`;

async function findAuthUser(admin, email) {
  for (let page = 1; page <= 10; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error || !data.users.length) return null;
    const u = data.users.find((x) => (x.email || '').toLowerCase() === email);
    if (u) return u;
    if (data.users.length < 200) return null;
  }
  return null;
}

// Only the OWNER can use this. POST = invite / resend, DELETE = revoke or remove.
export default async function handler(req, res) {
  const s = await requireApiRole(req, res, ['owner']);
  if (!s) return;
  const admin = adminClient();
  const me = s.profile;
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();

  try {
    if (!EMAIL.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });

    if (req.method === 'POST') {
      if (email === me.email.toLowerCase()) return res.status(400).json({ error: 'That is your own account.' });
      const existing = await findAuthUser(admin, email);
      if (existing) {
        const { data: prof } = await admin.from('profiles').select('role').eq('id', existing.id).maybeSingle();
        if (prof && prof.role === 'owner') return res.status(400).json({ error: 'That email belongs to an owner.' });
        if (existing.last_sign_in_at) {
          return res.status(400).json({ error: 'This person already has an active account. Remove them first if you want to invite them again.' });
        }
        await admin.auth.admin.deleteUser(existing.id); // replace an unused invitation
      }
      await admin.from('invitations').update({ status: 'revoked' }).eq('email', email).eq('status', 'pending');
      const ins = await admin.from('invitations').insert({ email, invited_by: me.id });
      if (ins.error) return res.status(400).json({ error: ins.error.message });

      const redirectTo = siteUrl(req) + '/admin/accept';
      let link = null;
      if (body.sendEmail === false) {
        const { data, error } = await admin.auth.admin.generateLink({ type: 'invite', email, options: { redirectTo } });
        if (error) throw error;
        // Our own link: the person must press a button on our page, so chat apps that "preview" links
        // (WhatsApp, Telegram) cannot use up the one-time token before the person does.
        link = `${siteUrl(req)}/admin/accept?token_hash=${encodeURIComponent(data.properties.hashed_token)}&type=invite`;
      } else {
        const { error } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo });
        if (error) throw error;
      }
      await logActivity(me, body.resend ? 'admin.invite_resent' : 'admin.invited', 'admin', email, { by: link ? 'link' : 'email' });
      return res.status(200).json({ ok: true, link });
    }

    if (req.method === 'DELETE') {
      const u = await findAuthUser(admin, email);
      if (u) {
        const { data: prof } = await admin.from('profiles').select('role').eq('id', u.id).maybeSingle();
        if (prof && prof.role === 'owner') return res.status(400).json({ error: 'Owner accounts cannot be removed here.' });
        await admin.auth.admin.deleteUser(u.id); // also removes their profile; their articles stay
      }
      await admin.from('invitations').update({ status: 'revoked' }).eq('email', email).eq('status', 'pending');
      await logActivity(me, body.mode === 'remove' ? 'admin.removed' : 'admin.revoked', 'admin', email);
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (e) {
    const msg = String(e && e.message || '');
    if (/rate limit/i.test(msg)) return res.status(429).json({ error: 'Too many emails sent. Wait a few minutes, or use â€œGet link insteadâ€.' });
    return res.status(400).json({ error: msg || 'Something went wrong. Please try again.' });
  }
}

import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminShell, { LocalTime } from '../../../components/admin/AdminShell';
import { withRole } from '../../../lib/auth';
import { adminClient } from '../../../lib/supabase/admin';
import { api } from '../../../lib/api';
import s from '../../../styles/admin.module.css';

export default function Admins({ me, rows }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [link, setLink] = useState('');

  const refresh = () => router.replace(router.asPath);

  const invite = async (target, sendEmail, resend = false) => {
    setBusy(true); setErr(''); setMsg(''); setLink('');
    try {
      const r = await api('POST', '/api/admin/invitations', { email: target, sendEmail, resend });
      if (r.link) setLink(r.link); else setMsg(`Invitation sent to ${target}.`);
      setEmail('');
      await refresh();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  const remove = async (row, mode) => {
    const text = mode === 'remove'
      ? `Remove ${row.email}? They lose access straight away. Their articles stay.`
      : `Revoke the invitation for ${row.email}?`;
    if (!window.confirm(text)) return;
    setBusy(true); setErr(''); setMsg(''); setLink('');
    try {
      await api('DELETE', '/api/admin/invitations', { email: row.email, mode });
      setMsg(mode === 'remove' ? `${row.email} was removed.` : 'Invitation revoked.');
      await refresh();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  const copy = async () => { try { await navigator.clipboard.writeText(link); setMsg('Link copied.'); } catch (e) {} };

  return (
    <AdminShell me={me} title="Manage Admins">
      <div className={s.row} style={{ marginBottom: 16 }}>
        <button className={s.btn} type="button" onClick={() => { setOpen((o) => !o); setErr(''); }}>{open ? 'Close' : 'Add Admin'}</button>
        <span className={s.muted}>Invited people get Editor access only.</span>
      </div>

      {open && (
        <div className={s.panel}>
          <h2>Invite an editor</h2>
          <div className={s.field}>
            <label htmlFor="ie">Email address</label>
            <input id="ie" className={s.input} type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className={s.row}>
            <button className={s.btn} type="button" disabled={busy || !email} onClick={() => invite(email.trim(), true)}>Send Invitation</button>
            <button className={s.ghost} type="button" disabled={busy || !email} onClick={() => invite(email.trim(), false)}>Get link instead (no email)</button>
          </div>
          <p className={s.muted} style={{ fontSize: 13, marginBottom: 0 }}>The invitation link works once and expires. “Get link instead” lets you send it yourself, for example on WhatsApp.</p>
        </div>
      )}

      {err && <div className={s.err}>{err}</div>}
      {msg && <div className={s.ok}>{msg}</div>}
      {link && (
        <div className={s.panel}>
          <b>Invitation link</b>
          <div className={s.link}>{link}</div>
          <button className={s.ghost} type="button" onClick={copy}>Copy link</button>
        </div>
      )}

      <div className={s.panel}>
        <h2>Admins and invitations</h2>
        {rows.length === 0 ? (
          <p className={s.muted}>No editors yet. Click “Add Admin” to invite the first one.</p>
        ) : (
          <table className={s.table}>
            <thead><tr><th>Email</th><th>Status</th><th>Invited</th><th>Last access</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.email}>
                  <td>{r.email}</td>
                  <td><span className={`${s.badge} ${s[r.status]}`}>{r.status === 'accepted' ? 'Accepted' : r.status === 'expired' ? 'Expired' : 'Pending'}</span></td>
                  <td><LocalTime iso={r.invitedAt} /></td>
                  <td><LocalTime iso={r.lastSeen} /></td>
                  <td>
                    <div className={s.row} style={{ justifyContent: 'flex-end' }}>
                      {r.status !== 'accepted' && (
                        <>
                          <button className={s.ghost} type="button" disabled={busy} onClick={() => invite(r.email, true, true)}>Resend</button>
                          <button className={s.ghost} type="button" disabled={busy} onClick={() => invite(r.email, false, true)}>New link</button>
                          <button className={`${s.ghost} ${s.danger}`} type="button" disabled={busy} onClick={() => remove(r, 'revoke')}>Revoke</button>
                        </>
                      )}
                      {r.status === 'accepted' && (
                        <button className={`${s.ghost} ${s.danger}`} type="button" disabled={busy} onClick={() => remove(r, 'remove')}>Remove</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['owner'], async () => {
  const admin = adminClient();
  const { data: invites } = await admin.from('invitations')
    .select('email,status,expires_at,created_at').neq('status', 'revoked').order('created_at', { ascending: false });
  const { data: profiles } = await admin.from('profiles').select('email,last_seen_at,created_at').eq('role', 'editor');
  const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
  const authBy = {};
  ((list && list.users) || []).forEach((u) => { authBy[(u.email || '').toLowerCase()] = u; });
  const profBy = {};
  (profiles || []).forEach((p) => { profBy[p.email.toLowerCase()] = p; });

  const seen = new Set();
  const rows = [];
  for (const inv of invites || []) {
    const email = inv.email.toLowerCase();
    if (seen.has(email)) continue;
    seen.add(email);
    const u = authBy[email];
    let status = inv.status;
    if (status === 'pending' && u && u.last_sign_in_at) {
      status = 'accepted';
      await admin.from('invitations').update({ status: 'accepted', accepted_at: u.last_sign_in_at }).eq('email', email).eq('status', 'pending');
    } else if (status === 'pending' && new Date(inv.expires_at) < new Date()) {
      status = 'expired';
    }
    const p = profBy[email];
    rows.push({
      email,
      status,
      invitedAt: inv.created_at,
      lastSeen: (p && p.last_seen_at) || (u && u.last_sign_in_at) || null,
    });
  }
  return { props: { rows } };
});

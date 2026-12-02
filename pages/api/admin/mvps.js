import { requireApiRole } from '../../../lib/auth';
import { cleanMvp, isUuid } from '../../../lib/teams';
import { STAGE_NAMES } from '../../../lib/pmgc';

const SCOPES = ['Overall', ...STAGE_NAMES];

export default async function handler(req, res) {
  const s = await requireApiRole(req, res, ['owner', 'editor']);
  if (!s) return;
  const { supabase, profile } = s;
  const owner = profile.role === 'owner';
  const b = req.body || {};

  try {
    if (req.method === 'POST') {
      const { value, error: bad } = cleanMvp(b, SCOPES);
      if (bad) return res.status(400).json({ error: bad });
      const status = owner ? 'published' : 'pending';
      const { error } = await supabase.from('pmgc_mvps').insert({ ...value, status, submitted_by: profile.id, reviewed_by: owner ? profile.id : null });
      if (error) throw error;
      return res.status(200).json({ ok: true, published: owner });
    }
    if (req.method === 'PATCH') {
      if (!isUuid(b.id)) return res.status(400).json({ error: 'Unknown entry.' });
      if (!owner) return res.status(403).json({ error: 'Only the owner can do this.' });
      const patch = b.action === 'approve' ? { status: 'published', reviewed_by: profile.id }
        : b.action === 'reject' ? { status: 'rejected', review_note: String(b.note || '').trim().slice(0, 500), reviewed_by: profile.id }
        : b.action === 'unpublish' ? { status: 'rejected', review_note: 'Unpublished by the owner.', reviewed_by: profile.id }
        : null;
      if (!patch) return res.status(400).json({ error: 'Unknown action.' });
      if (b.action === 'reject' && !patch.review_note) return res.status(400).json({ error: 'Write a short note explaining the rejection.' });
      const { error } = await supabase.from('pmgc_mvps').update(patch).eq('id', b.id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'DELETE') {
      if (!isUuid(b.id)) return res.status(400).json({ error: 'Unknown entry.' });
      const { data: row } = await supabase.from('pmgc_mvps').select('submitted_by').eq('id', b.id).maybeSingle();
      if (!row) return res.status(404).json({ error: 'Entry not found.' });
      if (!owner && row.submitted_by !== profile.id) return res.status(403).json({ error: 'You can only remove your own entries.' });
      const { error } = await supabase.from('pmgc_mvps').delete().eq('id', b.id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (e) {
    return res.status(400).json({ error: (e && e.message) || 'Something went wrong. Please try again.' });
  }
}

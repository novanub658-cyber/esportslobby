import { requireApiRole } from '../../../lib/auth';
import { isUuid } from '../../../lib/articles';

// Owner only: delete a picture from the library and from storage.
export default async function handler(req, res) {
  const s = await requireApiRole(req, res, ['owner']);
  if (!s) return;
  if (req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed.' });
  const id = req.body && req.body.id;
  if (!isUuid(id)) return res.status(400).json({ error: 'Unknown picture.' });
  const { data: row } = await s.supabase.from('media').select('path').eq('id', id).maybeSingle();
  if (!row) return res.status(404).json({ error: 'Picture not found.' });
  const rm = await s.supabase.storage.from('media').remove([row.path]);
  if (rm.error) return res.status(400).json({ error: rm.error.message });
  const { error } = await s.supabase.from('media').delete().eq('id', id);
  if (error) return res.status(400).json({ error: error.message });
  return res.status(200).json({ ok: true });
}

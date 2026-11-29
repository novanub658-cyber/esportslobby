import { requireApiRole } from '../../../lib/auth';

// Marks your own notifications as read.
export default async function handler(req, res) {
  const s = await requireApiRole(req, res, ['owner', 'editor']);
  if (!s) return;
  if (req.method !== 'PATCH') return res.status(405).json({ error: 'Method not allowed.' });
  const { error } = await s.supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', s.profile.id).is('read_at', null);
  if (error) return res.status(400).json({ error: error.message });
  return res.status(200).json({ ok: true });
}

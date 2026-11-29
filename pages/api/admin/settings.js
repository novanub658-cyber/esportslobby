import { requireApiRole } from '../../../lib/auth';
import { adminClient } from '../../../lib/supabase/admin';
import { logActivity } from '../../../lib/log';

// Owner only: saves the public website settings (the Trending topics on the home page).
export default async function handler(req, res) {
  const s = await requireApiRole(req, res, ['owner']);
  if (!s) return;
  if (req.method !== 'PATCH') return res.status(405).json({ error: 'Method not allowed.' });
  const raw = Array.isArray(req.body && req.body.trending_topics) ? req.body.trending_topics : [];
  const topics = raw.map((t) => String(t).trim().slice(0, 40)).filter(Boolean).slice(0, 8);
  const { error } = await adminClient().from('settings').upsert({ key: 'public', value: { trending_topics: topics }, updated_at: new Date().toISOString() });
  if (error) return res.status(400).json({ error: error.message });
  await logActivity(s.profile, 'settings.updated', 'settings', 'public', { trending_topics: topics });
  try { await res.revalidate('/'); } catch (e) {}
  return res.status(200).json({ ok: true, topics });
}

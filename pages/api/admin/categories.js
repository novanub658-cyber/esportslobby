import { requireApiRole } from '../../../lib/auth';
import { logActivity } from '../../../lib/log';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9-]{2,30}$/;

// Only the OWNER can use this. It talks to the database as the owner, so the database rules back it up.
export default async function handler(req, res) {
  const s = await requireApiRole(req, res, ['owner']);
  if (!s) return;
  const { supabase, profile } = s;
  const b = req.body || {};
  const name = String(b.name || '').trim();
  const color = /^#[0-9a-fA-F]{6}$/.test(b.color) ? b.color : '#f97316';
  const sort_order = Number.isFinite(+b.sort_order) ? Math.trunc(+b.sort_order) : 0;

  if (req.method === 'POST' || req.method === 'PATCH') {
    if (name.length < 1 || name.length > 40) return res.status(400).json({ error: 'Enter a category name (up to 40 characters).' });
  }

  if (req.method === 'POST') {
    const slug = String(b.slug || '').trim().toLowerCase();
    if (!SLUG.test(slug)) return res.status(400).json({ error: 'The short name must be 2 to 30 letters, numbers or dashes.' });
    const { data, error } = await supabase.from('categories').insert({ name, slug, color, sort_order }).select('id').single();
    if (error) return res.status(400).json({ error: error.code === '23505' ? 'That short name is already used.' : error.message });
    await logActivity(profile, 'category.created', 'category', data.id, { name });
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'PATCH') {
    if (!UUID.test(String(b.id))) return res.status(400).json({ error: 'Unknown category.' });
    const { error } = await supabase.from('categories').update({ name, color, sort_order }).eq('id', b.id);
    if (error) return res.status(400).json({ error: error.message });
    await logActivity(profile, 'category.edited', 'category', b.id, { name });
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'DELETE') {
    if (!UUID.test(String(b.id))) return res.status(400).json({ error: 'Unknown category.' });
    const { error } = await supabase.from('categories').delete().eq('id', b.id);
    if (error) {
      return res.status(400).json({ error: error.code === '23503' ? 'This category still has articles. Move or delete those articles first.' : error.message });
    }
    await logActivity(profile, 'category.deleted', 'category', b.id);
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}

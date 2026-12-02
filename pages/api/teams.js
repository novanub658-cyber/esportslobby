import { createClient } from '@supabase/supabase-js';
let sb;
const client = () => sb || (sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } }));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  try {
    const { data: teams } = await client().from('pmgc_teams').select('id,name,slug,logo_url,region,journey').eq('status', 'published').order('name');
    const ids = (teams || []).map((t) => t.id);
    const { data: players } = ids.length ? await client().from('pmgc_players').select('team_id,name,ign,role,photo_url').in('team_id', ids).order('sort_order') : { data: [] };
    const bySlug = (teams || []).map((t) => ({ ...t, players: (players || []).filter((p) => p.team_id === t.id) }));
    res.status(200).json({ teams: bySlug });
  } catch (e) {
    res.status(200).json({ teams: [] });
  }
}

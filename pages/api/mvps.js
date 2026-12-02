import { createClient } from '@supabase/supabase-js';
let sb;
const client = () => sb || (sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } }));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  try {
    const { data } = await client().from('pmgc_mvps').select('id,scope,player_name,team_name,note,image_url').eq('status', 'published').order('created_at', { ascending: false });
    res.status(200).json({ mvps: data || [] });
  } catch (e) {
    res.status(200).json({ mvps: [] });
  }
}

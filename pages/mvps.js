import Head from 'next/head';
import { createClient } from '@supabase/supabase-js';
import { BackLink } from '../components/ui';

export default function Mvps({ mvps }) {
  const groups = {};
  mvps.forEach((m) => { (groups[m.scope] = groups[m.scope] || []).push(m); });
  return (
    <section>
      <Head><title>PMGC 2026 MVPs | esports lobby.gg</title></Head>
      <div className="w">
        <BackLink />
        <h2>PMGC 2026 MVPs</h2>
        {Object.keys(groups).length === 0 ? <p className="sub">No MVPs announced yet.</p> : Object.entries(groups).map(([scope, list]) => (
          <div key={scope} style={{ marginBottom: 22 }}>
            <h3 style={{ marginBottom: 8 }}>{scope}</h3>
            <div className="grid">
              {list.map((m) => (
                <div key={m.id} className="c" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  {m.image_url ? <img src={m.image_url} alt="" style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }} /> : <div className="av" style={{ width: 44, height: 44 }}>{m.player_name.slice(0, 2).toUpperCase()}</div>}
                  <div><b>{m.player_name}</b>{m.team_name && <div className="meta">{m.team_name}</div>}{m.note && <p style={{ margin: '4px 0 0' }} className="sub">{m.note}</p>}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export async function getStaticProps() {
  // If the database can't be reached when the site is built, show an empty page instead of
  // failing the whole deploy. ISR retries again in 30 seconds.
  try {
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
    const { data } = await sb.from('pmgc_mvps').select('id,scope,player_name,team_name,note,image_url').eq('status', 'published').order('created_at', { ascending: false });
    return { props: { mvps: data || [] }, revalidate: 60 };
  } catch (e) {
    return { props: { mvps: [] }, revalidate: 30 };
  }
}

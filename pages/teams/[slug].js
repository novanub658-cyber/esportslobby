import Head from 'next/head';
import { useEffect, useState } from 'react';
import { BackLink, Tag } from '../../components/ui';

// Public team profile: logo, roster, journey, and this team's per-stage PMGC results (read live from /api/pmgc).
export default function TeamPage({ team }) {
  const [stages, setStages] = useState([]);
  const [mvps, setMvps] = useState([]);
  useEffect(() => {
    fetch('/api/pmgc').then((r) => r.json()).then((d) => setStages((d && d.stages) || [])).catch(() => {});
    fetch('/api/mvps').then((r) => r.json()).then((d) => setMvps((d && d.mvps) || [])).catch(() => {});
  }, []);
  const norm = (t) => String(t).trim().toLowerCase();
  const results = stages.map((st) => ({ stage: st.name, row: (st.rows || []).find((r) => norm(r.team) === norm(team.name)) })).filter((x) => x.row);
  const myMvps = mvps.filter((m) => m.team_name && norm(m.team_name) === norm(team.name));

  return (
    <section>
      <Head><title>{team.name} | esports lobby.gg</title></Head>
      <div className="w">
        <BackLink href="/teams" />
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 10 }}>
          {team.logo_url ? <img src={team.logo_url} alt="" style={{ width: 72, height: 72, borderRadius: 14, objectFit: 'cover' }} />
            : <div className="av" style={{ width: 72, height: 72, fontSize: 22 }}>{team.name.slice(0, 2).toUpperCase()}</div>}
          <div><h2 style={{ margin: 0, fontSize: 30 }}>{team.name}</h2>{team.region && <p className="sub" style={{ margin: 0 }}>{team.region}</p>}</div>
        </div>

        {team.journey && (<div className="c" style={{ marginBottom: 20 }}><b>How they made it to PMGC</b><p style={{ marginTop: 8 }}>{team.journey}</p></div>)}

        <h2>Roster</h2>
        <div className="grid" style={{ marginBottom: 20 }}>
          {(team.players || []).map((p, i) => (
            <div key={i} className="c" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              {p.photo_url ? <img src={p.photo_url} alt="" style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover' }} />
                : <div className="av" style={{ width: 46, height: 46 }}>{p.name.slice(0, 2).toUpperCase()}</div>}
              <div><b>{p.name}</b>{p.ign && <div className="meta">IGN: {p.ign}</div>}{p.role && <div className="meta">{p.role}</div>}</div>
            </div>
          ))}
          {!team.players.length && <p className="sub">Roster not added yet.</p>}
        </div>

        <h2>PMGC 2026 results</h2>
        {results.length === 0 ? <p className="sub">No stage results for this team yet.</p> : (
          <div className="c tw" style={{ marginBottom: 20 }}>
            <table><thead><tr><th>Stage</th><th>Rank</th><th>MP</th><th>PP</th><th>EP</th><th>Total</th></tr></thead>
              <tbody>{results.map((x) => (<tr key={x.stage}><td>{x.stage}</td><td>{x.row.rank}</td><td>{x.row.mp}</td><td>{x.row.pp}</td><td>{x.row.ep}</td><td>{x.row.total}</td></tr>))}</tbody>
            </table>
          </div>
        )}

        {myMvps.length > 0 && (
          <>
            <h2>MVPs</h2>
            <div className="grid">{myMvps.map((m) => (
              <div key={m.id} className="c"><b>{m.player_name}</b><div className="meta">{m.scope}</div>{m.note && <p style={{ marginTop: 6 }}>{m.note}</p>}</div>
            ))}</div>
          </>
        )}
      </div>
    </section>
  );
}

export async function getStaticPaths() { return { paths: [], fallback: 'blocking' }; }

export async function getStaticProps({ params }) {
  // If the database can't be reached when the site is built, don't fail the whole deploy.
  // Showing "not found" here just means this one team's page is tried again in 30 seconds.
  try {
    const { createClient } = require('@supabase/supabase-js');
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
    const { data: team } = await sb.from('pmgc_teams').select('id,name,slug,logo_url,region,journey').eq('slug', params.slug).eq('status', 'published').maybeSingle();
    if (!team) return { notFound: true, revalidate: 30 };
    const { data: players } = await sb.from('pmgc_players').select('name,ign,role,photo_url').eq('team_id', team.id).order('sort_order');
    return { props: { team: { ...team, players: players || [] } }, revalidate: 60 };
  } catch (e) {
    return { notFound: true, revalidate: 30 };
  }
}

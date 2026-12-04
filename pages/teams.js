import Head from 'next/head';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import { BackLink } from '../components/ui';

export default function Teams({ teams }) {
  return (
    <section>
      <Head><title>PMGC 2026 Teams | esports lobby.gg</title></Head>
      <div className="w">
        <BackLink />
        <h2>PMGC 2026 Teams</h2>
        <p className="sub">Tap a team to see their roster, journey and stage-by-stage results.</p>
        {teams.length === 0 ? <p className="sub">No teams added yet.</p> : (
          <div className="grid">
            {teams.map((t) => (
              <Link key={t.slug} className="c" href={`/teams/${t.slug}`} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                {t.logo_url ? <img src={t.logo_url} alt="" style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover' }} />
                  : <div className="av" style={{ width: 44, height: 44 }}>{t.name.slice(0, 2).toUpperCase()}</div>}
                <div><b>{t.name}</b>{t.region && <div className="meta">{t.region}</div>}</div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export async function getStaticProps() {
  // If the database can't be reached when the site is built, show an empty page instead of
  // failing the whole deploy. ISR retries again in 30 seconds.
  try {
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
    const { data } = await sb.from('pmgc_teams').select('name,slug,logo_url,region').eq('status', 'published').order('name');
    return { props: { teams: data || [] }, revalidate: 60 };
  } catch (e) {
    return { props: { teams: [] }, revalidate: 30 };
  }
}

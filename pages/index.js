import Link from 'next/link';
import { GAMES, TOPICS, sortedPosts } from '../data/content';
import { GameCard, PostCard } from '../components/ui';
import AdSlot from '../components/AdSlot';
import { byRegion, useRegion } from '../components/Region';

export default function Home({ posts }) {
  const { region, setRegion, ready } = useRegion();
  const list = byRegion(posts, region);
  const latest = list.slice(0, 3);
  const other = region === 'india' ? 'global' : 'india';
  return (
    <>
      <header className="hero">
        <div className="w">
          <h1>Where every <span>lobby</span> gets its story.</h1>
          <p>News, match highlights, tournament coverage, interviews, memes and live streams across BGMI, PUBG, GTA 6, Valorant, Free Fire and Clash of Clans.</p>
          <Link className="btn" href="/posts">Latest posts</Link>
        </div>
      </header>

      <div className="w">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HEADER} d={[728, 90]} m={[320, 100]} />
      </div>

      <div key={region} className="rfade" style={{ visibility: ready ? 'visible' : 'hidden' }}>
        <section>
          <div className="w">
            <h2>Games</h2>
            <p className="sub">Pick a game to see only its news, highlights and schedule.</p>
            <div className="grid">
              {Object.keys(GAMES).map((k, i) => (
                <GameCard key={k} k={k} i={i} count={list.filter((p) => p.game === k).length} />
              ))}
            </div>
          </div>
        </section>

        <section>
          <div className="w">
            <h2>Latest posts</h2>
            <p className="sub">Fresh from the lobby · {region === 'india' ? 'India' : 'Global'} stories</p>
            {latest.length ? (
              <div className="grid">{latest.map((p) => <PostCard key={p.id} p={p} />)}</div>
            ) : (
              <div className="c more">
                <b>No {region === 'india' ? 'India' : 'Global'} stories yet.</b>
                <button className="chip" type="button" onClick={() => setRegion(other)}>Show {other === 'india' ? 'India' : 'Global'} stories</button>
              </div>
            )}
            <div className="c more">
              <b>Check more about this game</b>
              <Link className="chip" href="/posts?game=bgmi">BGMI →</Link>
              <Link className="chip" href="/posts?game=gta6">GTA 6 →</Link>
            </div>
          </div>
        </section>
      </div>

      <section>
        <div className="w">
          <h2 className="blink">Trending</h2>
          <p className="sub">Tournaments everyone is talking about.</p>
          <div className="chips">
            {TOPICS.map((t) => <Link key={t} className="chip" href={`/posts?topic=${encodeURIComponent(t)}`}>{t}</Link>)}
          </div>
        </div>
      </section>

      <div className="w">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER} d={[728, 90]} m={[320, 50]} />
      </div>
    </>
  );
}

export function getStaticProps() {
  return { props: { posts: sortedPosts() } };
}

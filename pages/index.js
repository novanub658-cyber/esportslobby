import Link from 'next/link';
import { GAMES, POSTS, TOPICS, sortedPosts } from '../data/content';
import { GameCard, PostCard } from '../components/ui';

export default function Home({ latest, counts }) {
  return (
    <>
      <header className="hero">
        <div className="w">
          <img src="/logo.png" alt="esports lobby logo" className="hlogo" />
          <h1>Where every <span>lobby</span> gets its story.</h1>
          <p>News, match highlights, tournament coverage, interviews, memes and live streams across BGMI, PUBG, GTA 6, Valorant, Free Fire and Clash of Clans.</p>
          <Link className="btn" href="/posts">Latest posts</Link>
        </div>
      </header>

      <section>
        <div className="w">
          <h2>Games</h2>
          <p className="sub">Pick a game to see only its news, highlights and schedule.</p>
          <div className="grid">
            {Object.keys(GAMES).map((k, i) => <GameCard key={k} k={k} i={i} count={counts[k]} />)}
          </div>
        </div>
      </section>

      <section>
        <div className="w">
          <h2>Latest posts</h2>
          <p className="sub">Fresh from the lobby.</p>
          <div className="grid">{latest.map((p) => <PostCard key={p.id} p={p} />)}</div>
          <div className="c more">
            <b>Check more about this game</b>
            <Link className="chip" href="/posts?game=bgmi">BGMI →</Link>
            <Link className="chip" href="/posts?game=gta6">GTA 6 →</Link>
          </div>
        </div>
      </section>

      <section>
        <div className="w">
          <h2 className="blink">Trending</h2>
          <p className="sub">Tournaments everyone is talking about.</p>
          <div className="chips">
            {TOPICS.map((t) => <Link key={t} className="chip" href={`/posts?topic=${encodeURIComponent(t)}`}>{t}</Link>)}
          </div>
        </div>
      </section>
    </>
  );
}

export function getStaticProps() {
  const counts = {};
  Object.keys(GAMES).forEach((k) => { counts[k] = POSTS.filter((p) => p.game === k).length; });
  return { props: { latest: sortedPosts().slice(0, 3), counts } };
}

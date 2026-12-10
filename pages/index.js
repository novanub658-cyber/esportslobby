import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { TOPICS } from '../data/content';
import { GameCard, PostCard } from '../components/ui';
import AdSlot from '../components/AdSlot';
import { byRegion, useRegion } from '../components/Region';
import { useGames, visibleKeys } from '../components/Games';
import { getCategories, getPublished, getTrending } from '../lib/public';
import PmgcCountdown from '../components/PmgcCountdown';

// A scrolling ticker of the newest real headlines, broadcast-lower-third style.
// Shows nothing if there isn't enough real content yet (never invents filler).
function Ticker({ posts }) {
  if (!posts.length) return null;
  const items = posts.slice(0, 6);
  return (
    <div className="ticker">
      <span className="livebadge"><i />LIVE</span>
      <div className="ticker-track">
        <span>
          {items.map((p, i) => (
            <span key={p.id}><b>{p.type}</b>{p.title}{i < items.length - 1 && <em>//</em>}</span>
          ))}
        </span>
      </div>
    </div>
  );
}

export default function Home({ posts, topics }) {
  const router = useRouter();
  const { region, setRegion, ready } = useRegion();
  const games = useGames();
  const [q, setQ] = useState('');
  const [sg, setSg] = useState('');
  const list = byRegion(posts, region);
  const featured = list[0] || null;
  const latest = list.slice(1, 4);
  const other = region === 'india' ? 'global' : 'india';
  return (
    <>
      <header className="hero">
        <div className="w">
          <Ticker posts={list} />
          <h1>Where every <span>lobby</span> gets its story.</h1>
          <p>News, match highlights, tournament coverage, interviews, memes and live streams across BGMI, PUBG, GTA 6, Valorant, Free Fire and Clash of Clans.</p>
          <form
            className="searchbar"
            onSubmit={(e) => {
              e.preventDefault();
              const params = new URLSearchParams();
              if (sg) params.set('game', sg);
              if (q.trim()) params.set('q', q.trim());
              router.push(`/posts${params.toString() ? '?' + params.toString() : ''}`);
            }}
          >
            <select value={sg} onChange={(e) => setSg(e.target.value)} aria-label="Choose a game">
              <option value="">All games</option>
              {visibleKeys(games).map((k) => <option key={k} value={k}>{games[k].name}</option>)}
            </select>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search news, teams, results…" aria-label="Search" />
            <button type="submit">Search</button>
          </form>
          <Link className="btn" href="/posts" style={{ marginTop: 16, display: 'inline-block' }}>Latest posts</Link>
        </div>
      </header>

      <div className="w">
        <PmgcCountdown />
      </div>

      <div className="w">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HEADER} d={[728, 90]} m={[320, 100]} />
      </div>

      <div key={region} className="rfade" style={{ visibility: ready ? 'visible' : 'hidden' }}>
        <section>
          <div className="w">
            <h2>Games</h2>
            <p className="sub">Pick a game to see only its news, highlights and schedule.</p>
            <div className="grid" id="games-grid">
              {visibleKeys(games).map((k) => (
                <GameCard key={k} k={k} count={list.filter((p) => p.game === k).length} />
              ))}
            </div>
          </div>
        </section>

        {featured && (
          <section>
            <div className="w">
              <Link href={`/post/${featured.slug || featured.id}`} className="c featured">
                {featured.image && <img src={featured.image} alt="" />}
                <div className="featured-body">
                  <span className="meta">Featured<i className="pipe">/</i>{featured.type}</span>
                  <h2>{featured.title}</h2>
                  {featured.subtitle && <p className="sub">{featured.subtitle}</p>}
                </div>
              </Link>
            </div>
          </section>
        )}
        <section>
          <div className="w">
            <h2>Latest posts</h2>
            <p className="sub">Fresh from the lobby<i className="pipe">/</i>{region === 'india' ? 'India' : 'Global'} stories</p>
            {latest.length ? (
              <div className="feed">{latest.map((p, i) => <PostCard key={p.id} p={p} n={i + 1} />)}</div>
            ) : (
              <div className="c more">
                <b>No {region === 'india' ? 'India' : 'Global'} stories yet.</b>
                <button className="chip" type="button" onClick={() => setRegion(other)}>Show {other === 'india' ? 'India' : 'Global'} stories</button>
              </div>
            )}
            <div className="c more">
              <b>Check more about this game</b>
              {visibleKeys(games).slice(0, 2).map((k) => (
                <Link key={k} className="chip" href={`/posts?game=${k}`}>{games[k].name}</Link>
              ))}
            </div>
          </div>
        </section>
      </div>

      {topics.length > 0 && (
        <section>
          <div className="w">
            <h2 className="blink">Trending</h2>
            <p className="sub">Tournaments everyone is talking about.</p>
            <div className="chips">
              {topics.map((t) => <Link key={t} className="chip" href={`/posts?topic=${encodeURIComponent(t)}`}>{t}</Link>)}
            </div>
          </div>
        </section>
      )}

      <div className="w">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER} d={[728, 90]} m={[320, 50]} />
      </div>
    </>
  );
}

// Rebuilt in the background at most once a minute, so new articles appear without redeploying.
export async function getStaticProps() {
  const [posts, categories, topics] = await Promise.all([getPublished(100), getCategories(), getTrending(TOPICS)]);
  return { props: { posts, categories, topics }, revalidate: 60 };
}

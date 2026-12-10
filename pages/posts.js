import Head from 'next/head';
import Link from 'next/link';
import { TOPICS } from '../data/content';
import { BackLink, PostCard } from '../components/ui';
import AdSlot from '../components/AdSlot';
import { byRegion, useRegion } from '../components/Region';
import { useGames, visibleKeys } from '../components/Games';
import { getCategories, getPublished, getTrending } from '../lib/public';

export default function Posts({ posts, game, topic, q }) {
  const { region, setRegion, ready } = useRegion();
  const games = useGames();
  const list = byRegion(posts, region);
  const heading = q ? `Results for “${q}”` : topic || (game && games[game] ? games[game].name + ' posts' : 'Latest posts');
  const other = region === 'india' ? 'global' : 'india';

  // An ad after every 4th post.
  const items = [];
  list.forEach((p, i) => {
    items.push(<PostCard key={p.id} p={p} n={i + 1} />);
    if ((i + 1) % 4 === 0 && i < list.length - 1) {
      items.push(
        <div key={'ad' + i} className="adc">
          <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INFEED} d={[300, 250]} />
        </div>
      );
    }
  });

  return (
    <section>
      <Head><title>{heading} | esports lobby.gg</title></Head>
      <div className="w">
        <BackLink />
        <h2>{heading}</h2>
        <p className="sub">{q ? 'Matching news, highlights and results' : 'News, highlights, interviews, memes and streams'}<i className="pipe">/</i>{region === 'india' ? 'India' : 'Global'} stories</p>
        <div className="chips">
          <Link className={`chip${!game && !topic ? ' on' : ''}`} href="/posts">All</Link>
          {visibleKeys(games).map((k) => (
            <Link key={k} className={`chip${game === k ? ' on' : ''}`} href={`/posts?game=${k}`}>{games[k].name}</Link>
          ))}
        </div>
        <div key={region} className="rfade" style={{ visibility: ready ? 'visible' : 'hidden' }}>
          {list.length ? (
            <>
              <div className="feed">{items}</div>
              <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER} d={[728, 90]} m={[320, 50]} />
            </>
          ) : (
            <div className="c more">
              <b>No {region === 'india' ? 'India' : 'Global'} stories here yet.</b>
              <button className="chip" type="button" onClick={() => setRegion(other)}>Show {other === 'india' ? 'India' : 'Global'} stories</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export async function getServerSideProps({ query, res }) {
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  const [all, categories, topics] = await Promise.all([getPublished(100), getCategories(), getTrending(TOPICS)]);
  const game = typeof query.game === 'string' && categories.some((c) => c.slug === query.game) ? query.game : null;
  const topic = typeof query.topic === 'string' && topics.includes(query.topic) ? query.topic : null;
  const q = typeof query.q === 'string' ? query.q.trim().slice(0, 80) : '';
  const needle = q.toLowerCase();
  const posts = all.filter((p) => (!game || p.game === game) && (!topic || p.tags.includes(topic))
    && (!needle || (p.title + ' ' + (p.subtitle || '') + ' ' + p.tags.join(' ')).toLowerCase().includes(needle)));
  return { props: { posts, game, topic, q: q || null, categories } };
}

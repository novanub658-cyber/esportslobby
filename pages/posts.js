import Head from 'next/head';
import Link from 'next/link';
import { GAMES, TOPICS, sortedPosts } from '../data/content';
import { BackLink, PostCard } from '../components/ui';

export default function Posts({ list, game, topic }) {
  const heading = topic || (game ? GAMES[game].name + ' posts' : 'Latest posts');
  return (
    <section>
      <Head><title>{heading} | esports lobby.gg</title></Head>
      <div className="w">
        <BackLink />
        <h2>{heading}</h2>
        <p className="sub">News, highlights, interviews, memes and streams.</p>
        <div className="chips">
          <Link className={`chip${!game && !topic ? ' on' : ''}`} href="/posts">All</Link>
          {Object.entries(GAMES).map(([k, g]) => (
            <Link key={k} className={`chip${game === k ? ' on' : ''}`} href={`/posts?game=${k}`}>{g.name}</Link>
          ))}
        </div>
        {list.length ? (
          <div className="grid">{list.map((p) => <PostCard key={p.id} p={p} />)}</div>
        ) : (
          <p className="sub">No stories yet. Check back soon.</p>
        )}
      </div>
    </section>
  );
}

export function getServerSideProps({ query }) {
  const game = typeof query.game === 'string' && GAMES[query.game] ? query.game : null;
  const topic = typeof query.topic === 'string' && TOPICS.includes(query.topic) ? query.topic : null;
  const list = sortedPosts().filter((p) => (!game || p.game === game) && (!topic || p.topic === topic));
  return { props: { list, game, topic } };
}

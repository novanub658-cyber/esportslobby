import Head from 'next/head';
import { POSTS } from '../../data/content';
import { BackLink, Tag, TimeAgo } from '../../components/ui';
import AdSlot from '../../components/AdSlot';

export default function Post({ p }) {
  const body = p.body || ['This is a sample article. Replace it with your own story.'];
  const inContent = <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INARTICLE} d={[336, 280]} m={[300, 250]} />;
  return (
    <section>
      <Head>
        <title>{p.title} | esports lobby.gg</title>
        <meta name="description" content={body[0]} />
        <meta property="og:title" content={p.title} />
        {p.image && <meta property="og:image" content={p.image} />}
      </Head>
      <div className="w">
        <BackLink href="/posts" />
        <div className="art-grid">
          <article>
            <div className="meta">{p.type} · {p.region === 'india' ? 'India' : 'Global'}</div>
            <h2 style={{ fontSize: 32, lineHeight: 1.15, marginTop: 6 }}>{p.title}</h2>
            <p className="sub">Uploaded <TimeAgo ts={p.publishedAt} /> · By <b>{p.author}</b></p>
            {p.image && <img className="aimg" src={p.image} alt="" />}
            <div className="art">
              {body.map((t, i) => (
                <div key={i}>
                  <p>{t}</p>
                  {i === 1 && body.length > 2 && inContent}
                </div>
              ))}
            </div>
            {inContent}
            <div><Tag game={p.game} /></div>
          </article>
          <aside className="side">
            <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR} d={[300, 600]} m={[300, 250]} />
          </aside>
        </div>
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER} d={[728, 90]} m={[320, 50]} />
      </div>
    </section>
  );
}

export function getStaticPaths() {
  return { paths: POSTS.map((p) => ({ params: { id: String(p.id) } })), fallback: false };
}

export function getStaticProps({ params }) {
  const p = POSTS.find((x) => String(x.id) === params.id);
  return p ? { props: { p } } : { notFound: true };
}

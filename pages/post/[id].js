import Head from 'next/head';
import { useEffect } from 'react';
import { BackLink, Tag, TimeAgo } from '../../components/ui';
import AdSlot from '../../components/AdSlot';
import { supabaseBrowser } from '../../lib/supabase/browser';
import { getArticleBySlug, getCategories } from '../../lib/public';

// The address is /post/<slug>. (The file keeps the name [id].js.)
export default function Post({ p }) {
  const body = p.body.length ? p.body : [''];
  const inContent = <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INARTICLE} d={[336, 280]} m={[300, 250]} />;

  // Counts one view per visit (used for the owner's analytics).
  useEffect(() => {
    try {
      const key = 'viewed-' + p.id;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
      supabaseBrowser().rpc('increment_views', { p_article: p.id }).then(() => {});
    } catch (e) {}
  }, [p.id]);

  return (
    <section>
      <Head>
        <title>{(p.seoTitle || p.title) + ' | esports lobby.gg'}</title>
        <meta name="description" content={p.seoDescription || p.subtitle || body[0].slice(0, 160)} />
        <meta property="og:title" content={p.seoTitle || p.title} />
        {p.image && <meta property="og:image" content={p.image} />}
      </Head>
      <div className="w">
        <BackLink href="/posts" />
        <div className="art-grid">
          <article>
            <div className="meta">{p.type}<i className="pipe">/</i>{p.region === 'india' ? 'India' : 'Global'}</div>
            <h2 style={{ fontSize: 32, lineHeight: 1.15, marginTop: 6 }}>{p.title}</h2>
            {p.subtitle && <p className="sub" style={{ fontSize: 18 }}>{p.subtitle}</p>}
            <p className="sub">Uploaded <TimeAgo ts={p.publishedAt} /><i className="pipe">/</i>By <b>{p.author}</b></p>
            {p.image && <img className="aimg" src={p.image} alt={p.imageCaption || ''} />}
            {p.imageCaption && <p className="note" style={{ marginTop: -8 }}>{p.imageCaption}</p>}
            <div className="art">
              {body.map((t, i) => (
                <div key={i}>
                  <p>{t}</p>
                  {i === 1 && body.length > 2 && inContent}
                </div>
              ))}
              {p.images.map((im, i) => (
                <div key={'im' + i}>
                  <img className="aimg" src={im.url} alt={im.caption || ''} />
                  {im.caption && <p className="note" style={{ marginTop: -8 }}>{im.caption}</p>}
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

export async function getStaticPaths() {
  return { paths: [], fallback: 'blocking' };
}

export async function getStaticProps({ params }) {
  const [p, categories] = await Promise.all([getArticleBySlug(params.id), getCategories()]);
  if (!p) return { notFound: true, revalidate: 30 };
  return { props: { p, categories }, revalidate: 60 };
}

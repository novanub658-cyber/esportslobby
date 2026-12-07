import Head from 'next/head';
import Link from 'next/link';

export default function NotFound() {
  return (
    <section>
      <Head><title>Page not found | esports lobby.gg</title></Head>
      <div className="w" style={{ textAlign: 'center', padding: '60px 0' }}>
        <div className="meta">404</div>
        <h2 style={{ fontSize: 'clamp(28px,5vw,44px)', margin: '10px 0' }}>This lobby's empty.</h2>
        <p className="sub" style={{ maxWidth: 420, margin: '0 auto 24px' }}>
          The page you're looking for doesn't exist, or it's moved. Let's get you back in the game.
        </p>
        <div className="row" style={{ justifyContent: 'center', gap: 12 }}>
          <Link className="btn" href="/">Back to home</Link>
          <Link className="ghost chip" href="/posts">Latest posts</Link>
        </div>
      </div>
    </section>
  );
}

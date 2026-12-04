import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import '../styles/globals.css';
import Nav from '../components/Nav';
import PmgcIsland from '../components/PmgcIsland';
import ConsentBanner from '../components/ConsentBanner';
import { RegionProvider } from '../components/Region';
import { GamesProvider, mergeGames } from '../components/Games';
import { SOCIALS } from '../data/content';

const ADS_ON = process.env.NEXT_PUBLIC_ADS_ENABLED === 'true';
const CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

// Auto-tags the usual content blocks with a fade/slide-in that plays once, as they scroll into view.
function useScrollReveal(pathname) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const SEL = 'main .c, main section, main .grid > *, main .hero > .w > *';
    const tag = () => {
      document.querySelectorAll(SEL).forEach((el) => { if (!el.classList.contains('reveal') && !el.classList.contains('in')) el.classList.add('reveal'); });
    };
    tag();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el));
    // Content that loads after the page (region switch, live data) gets tagged and observed too.
    const mo = new MutationObserver(() => {
      tag();
      document.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el));
    });
    mo.observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [pathname]);
}

export default function App({ Component, pageProps }) {
  const router = useRouter();
  useScrollReveal(router.pathname);
  // The private dashboards do not use the public menu, footer, ads or PMGC pill.
  if (router.pathname.startsWith('/admin')) {
    return (
      <div>
        <Head><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" /></Head>
        <Component {...pageProps} />
      </div>
    );
  }
  return (
    <div>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>esports lobby.gg</title>
        <meta name="description" content="Esports news, results and streamers from India: BGMI, PUBG, GTA 6, Valorant, Free Fire and Clash of Clans." />
        <link rel="icon" href="/logo-icon.png" />
      </Head>
      {/* The AdSense script is loaded once for the whole site, and only when ads are switched on. */}
      {ADS_ON && CLIENT && (
        <Script id="adsense" async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`} crossOrigin="anonymous" strategy="afterInteractive" />
      )}
      <GamesProvider value={mergeGames(pageProps.categories)}>
      <RegionProvider>
        <Nav />
        <main><Component {...pageProps} /></main>
        <PmgcIsland />
        <ConsentBanner />
        <footer>
          <div className="w">
            <span>© 2026 esports lobby.gg</span>
            <span className="fl">
              <Link href="/about">About</Link> · <Link href="/contact">Contact</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
            </span>
            <span>
              <a href={SOCIALS.instagram} target="_blank" rel="noopener noreferrer">Instagram</a> ·{' '}
              <a href={SOCIALS.youtube} target="_blank" rel="noopener noreferrer">YouTube</a> ·{' '}
              <a href={SOCIALS.x} target="_blank" rel="noopener noreferrer">X</a>
            </span>
          </div>
        </footer>
      </RegionProvider>
      </GamesProvider>
    </div>
  );
}

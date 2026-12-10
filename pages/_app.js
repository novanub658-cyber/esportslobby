import Head from 'next/head';
import { useRouter } from 'next/router';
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

export default function App({ Component, pageProps }) {
  const router = useRouter();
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
          <div className="w footgrid">
            <span>© 2026 esports lobby.gg</span>
            <span className="footlinks">
              <Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
            </span>
            <span className="footlinks">
              <a href={SOCIALS.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
              <a href={SOCIALS.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>
              <a href={SOCIALS.x} target="_blank" rel="noopener noreferrer">X</a>
            </span>
          </div>
        </footer>
      </RegionProvider>
      </GamesProvider>
    </div>
  );
}

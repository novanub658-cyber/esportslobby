import Head from 'next/head';
import { Space_Grotesk } from 'next/font/google';
import '../styles/globals.css';
import Nav from '../components/Nav';
import PmgcIsland from '../components/PmgcIsland';
import { SOCIALS } from '../data/content';

const font = Space_Grotesk({ subsets: ['latin'], weight: ['400', '500', '700'] });

export default function App({ Component, pageProps }) {
  return (
    <div className={font.className}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>esports lobby.gg</title>
        <meta name="description" content="Esports news, results and streamers from India: BGMI, PUBG, GTA 6, Valorant, Free Fire and Clash of Clans." />
        <link rel="icon" href="/logo-icon.png" />
      </Head>
      <Nav />
      <main><Component {...pageProps} /></main>
      <PmgcIsland />
      <footer>
        <div className="w">
          <span>© 2026 esports lobby.gg</span>
          <span>
            <a href={SOCIALS.instagram} target="_blank" rel="noopener noreferrer">Instagram</a> ·{' '}
            <a href={SOCIALS.youtube} target="_blank" rel="noopener noreferrer">YouTube</a> ·{' '}
            <a href={SOCIALS.x} target="_blank" rel="noopener noreferrer">X</a>
          </span>
        </div>
      </footer>
    </div>
  );
}

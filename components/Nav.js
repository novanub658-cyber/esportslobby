import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRegion } from './Region';

const IndiaFlag = () => (
  <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true">
    <rect width="22" height="5.4" y="0" fill="#FF9933" />
    <rect width="22" height="5.3" y="5.4" fill="#fff" />
    <rect width="22" height="5.3" y="10.7" fill="#138808" />
    <circle cx="11" cy="8" r="2" fill="none" stroke="#000080" strokeWidth="0.8" />
    <rect x="0.5" y="0.5" width="21" height="15" rx="2" fill="none" stroke="rgba(128,128,128,.5)" />
  </svg>
);
const Globe = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
  </svg>
);

function RegionToggle() {
  const { region, setRegion } = useRegion();
  const india = region === 'india';
  return (
    <button
      className="tg rg"
      type="button"
      title={india ? 'India' : 'Global'}
      aria-label={`Region: ${india ? 'India' : 'Global'}. Switch to ${india ? 'Global' : 'India'}`}
      onClick={() => setRegion(india ? 'global' : 'india')}
    >
      <span key={region} className="rflip">{india ? <IndiaFlag /> : <Globe />}</span>
      <span className="rl">{india ? 'India' : 'Global'}</span>
    </button>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => { setDark(document.documentElement.dataset.theme === 'dark'); }, []);
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (!e.target.closest('#mn') && !e.target.closest('#mb')) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  const toggleTheme = () => {
    const t = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) {}
    setDark(!dark);
  };

  return (
    <>
      <nav>
        <div className="w">
          <button className="tg" id="mb" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} style={{ display: 'grid', placeItems: 'center', padding: '7px 9px' }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="3" cy="10" r="2" /><circle cx="10" cy="10" r="2" /><circle cx="17" cy="10" r="2" /></svg>
          </button>
          <RegionToggle />
          <Link className="logo" href="/" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img src="/logo-icon.png" alt="" />esports <b>lobby.gg</b>
          </Link>
          <button className="tg" id="th" aria-label="Toggle theme" onClick={toggleTheme}>{dark ? '☀' : '☾'}</button>
        </div>
      </nav>
      {open && (
        <div id="mn" onClick={(e) => { if (e.target.closest('a,button')) setOpen(false); }}>
          <Link href="/">Home</Link>
          <button className="mi" type="button" onClick={() => window.dispatchEvent(new Event('pmgc-open'))}><span className="mdot" />PMGC 2026 Live</button>
          <Link href="/posts">Latest posts</Link>
          <Link href="/schedule">Schedule</Link>
          <Link href="/stats">YouTuber stats</Link>
          <Link href="/creators">Creators</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </div>
      )}
    </>
  );
}

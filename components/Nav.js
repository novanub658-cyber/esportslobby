import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRegion } from './Region';

const IndiaFlag = () => (
  <svg width="24" height="16" viewBox="0 0 30 20" aria-hidden="true">
    <rect width="30" height="20" rx="2" fill="#fff" />
    <rect width="30" height="6.4" fill="#FF9933" />
    <rect y="13.6" width="30" height="6.4" fill="#138808" />
    <circle cx="15" cy="10" r="3.4" fill="none" stroke="#0d1a6e" strokeWidth="0.5" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(0 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(15 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(30 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(45 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(60 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(75 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(90 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(105 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(120 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(135 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(150 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(165 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(180 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(195 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(210 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(225 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(240 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(255 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(270 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(285 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(300 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(315 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(330 15 10)" />
      <line x1="15" y1="7.3" x2="15" y2="8.9" stroke="#0d1a6e" strokeWidth="0.26" transform="rotate(345 15 10)" />
    <circle cx="15" cy="10" r="0.55" fill="#0d1a6e" />
    <rect x="0.4" y="0.4" width="29.2" height="19.2" rx="1.6" fill="none" stroke="rgba(0,0,0,.12)" />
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

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const hue = (n) => { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const ini = (n) => {
  const w = n.replace(/[^A-Za-z0-9 ]/g, ' ').trim().split(/\s+/);
  return (w.length > 1 ? w.map((x) => x[0]).join('') : n.slice(0, 3)).slice(0, 3).toUpperCase();
};

// Floating "Dynamic Island" style PMGC live scoreboard. Reads /api/pmgc.
export default function PmgcIsland() {
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);
  const [near, setNear] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [D, setD] = useState(null);
  const [cur, setCur] = useState(null);
  const [teams, setTeams] = useState({});
  const [now, setNow] = useState(0);
  const ref = useRef(null);
  const used = useRef(false);
  const openRef = useRef(false);
  const goneRef = useRef(false);
  const sx = useRef(0);
  const sy = useRef(0);
  const sw = useRef(false);

  useEffect(() => { openRef.current = open; }, [open]);
  useEffect(() => { goneRef.current = gone; }, [gone]);

  const pull = useCallback(async () => {
    try {
      const r = await fetch('/api/pmgc', { cache: 'no-store' });
      if (!r.ok) throw new Error('bad');
      const d = await r.json();
      if (!d.available || !Array.isArray(d.stages) || !d.stages.length) throw new Error('none');
      setD(d);
      setCur((c) => (d.stages.some((x) => x.name === c) ? c : d.current));
    } catch (e) {
      setD(null);
    }
  }, []);

  // Team logos and links, looked up by name match. Optional: missing teams just fall back to initials.
  useEffect(() => {
    fetch('/api/teams').then((r) => r.json()).then((d) => {
      const m = {};
      (d.teams || []).forEach((t) => { m[String(t.name).trim().toLowerCase()] = t; });
      setTeams(m);
    }).catch(() => {});
  }, []);

  const openPanel = useCallback(() => {
    used.current = true;
    setGone(false);
    setOpen(true);
    pull();
  }, [pull]);

  // Load data now and then every minute.
  useEffect(() => {
    pull();
    const i = setInterval(() => { if (!document.hidden) pull(); }, 60000);
    return () => clearInterval(i);
  }, [pull]);

  // Open from the menu entry "PMGC 2026 Live".
  useEffect(() => {
    window.addEventListener('pmgc-open', openPanel);
    return () => window.removeEventListener('pmgc-open', openPanel);
  }, [openPanel]);

  // Suggest the pill every 30 seconds if the visitor has not opened it.
  useEffect(() => {
    const i = setInterval(() => {
      if (used.current || openRef.current || document.hidden) return;
      const wasGone = goneRef.current;
      if (wasGone) setGone(false);
      setTimeout(() => { setNudge(true); setTimeout(() => setNudge(false), 700); }, wasGone ? 550 : 0);
    }, 30000);
    return () => clearInterval(i);
  }, []);

  // Close on outside tap or Escape. Show the hide button when the mouse is near.
  useEffect(() => {
    const down = (e) => { if (openRef.current && ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === 'Escape' && openRef.current) setOpen(false); };
    const move = (e) => {
      if (e.pointerType === 'touch' || openRef.current || goneRef.current || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
      setNear(d < 70);
    };
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    document.addEventListener('pointermove', move);
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointermove', move);
    };
  }, []);

  // Tick the "updated X seconds ago" text while open.
  useEffect(() => {
    if (!open) return;
    setNow(Date.now());
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, [open]);

  const st = D ? D.stages.find((x) => x.name === cur) || D.stages[D.stages.length - 1] : null;
  const secs = D && now ? Math.max(0, Math.round((now - D.updated) / 1000)) : 0;
  const src = D && D.source && String(D.source.url || '');

  return (
    <div ref={ref} className={`isl${open ? ' open' : ''}${gone ? ' gone' : ''}${near ? ' near' : ''}${nudge ? ' nudge' : ''}`} aria-hidden={gone || undefined}>
      <button
        className="ic"
        type="button"
        aria-expanded={open}
        aria-label="Open PMGC live results"
        onClick={() => { if (!sw.current) openPanel(); }}
        onPointerDown={(e) => { sx.current = e.clientX; sy.current = e.clientY; }}
        onPointerUp={(e) => {
          if (e.pointerType !== 'touch') return;
          if (Math.abs(e.clientX - sx.current) > 50 && Math.abs(e.clientY - sy.current) < 30) {
            sw.current = true;
            setGone(true);
            setTimeout(() => { sw.current = false; }, 400);
          }
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ff7a2f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" /><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" /></svg>
        <span className="ld" />
        <span className="lv">LIVE</span>
        <span>PMGC LIVE RESULTS</span>
      </button>
      <button className="ix" type="button" aria-label="Hide PMGC live pill" onClick={(e) => { e.stopPropagation(); setGone(true); }}>✕</button>

      <div className="ip" role="dialog" aria-label="PMGC live results" aria-hidden={!open}>
        <div className="ih">
          <div><b>PMGC 2026</b><span>{st ? `${st.name} · ${st.matches} matches played` : ''}</span></div>
          <button type="button" aria-label="Minimize" onClick={() => setOpen(false)}>✕</button>
        </div>
        <div className="is">
          {D && D.stages.length > 1 && D.stages.map((x) => (
            <button key={x.name} type="button" className={x.name === st.name ? 'on' : ''} onClick={() => setCur(x.name)}>{x.name}</button>
          ))}
        </div>
        <div className="ib">
          {!st ? (
            <div className="un">Live results currently unavailable</div>
          ) : (
            <>
              <div className="rw hd"><span>#</span><span>TEAM</span><span>MP</span><span>PP</span><span>EP</span><span>PTS</span></div>
              {st.rows.map((r) => (
                <div key={r.rank + r.team} className={`rw${r.rank <= 3 ? ' top' : ''}`}>
                  <span className="rk">{r.rank}</span>
                  <span className="tm">
                    {(() => {
                      const t = teams[String(r.team).trim().toLowerCase()];
                      const img = t && t.logo_url ? <img src={t.logo_url} alt="" style={{ width: 26, height: 26, borderRadius: 7, objectFit: 'cover' }} /> : <i style={{ background: `hsl(${hue(r.team)} 55% 34%)` }}>{ini(r.team)}</i>;
                      return t ? <Link href={`/teams/${t.slug}`} style={{ display: 'contents', color: 'inherit' }}>{img}</Link> : img;
                    })()}
                    <em>{teams[String(r.team).trim().toLowerCase()] ? <Link href={`/teams/${teams[String(r.team).trim().toLowerCase()].slug}`} style={{ color: 'inherit' }}>{r.team}</Link> : r.team}{r.wins ? <small>{r.wins} WWCD</small> : null}</em>
                  </span>
                  <span>{r.mp}</span><span>{r.pp}</span><span>{r.ep}</span><span className="tt">{r.total}</span>
                </div>
              ))}
            </>
          )}
        </div>
        <div className="if">
          {D && (
            <>
              <span>Updated {secs < 60 ? secs + 's' : Math.floor(secs / 60) + 'm'} ago · {new Date(D.updated).toLocaleTimeString()} · MP matches, PP placement, EP elimination</span>
              <Link href="/teams" style={{ color: '#ff9a6a' }}>All teams</Link>
              <Link href="/mvps" style={{ color: '#ff9a6a' }}>MVPs</Link>
              {src.startsWith('https://liquipedia.net/') && <span>Data: <a href={src} target="_blank" rel="noopener noreferrer">Liquipedia</a> (CC BY-SA)</span>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

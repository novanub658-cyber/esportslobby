import { useEffect, useState } from 'react';
import Link from 'next/link';

// PMGC 2026 Grand Finals: 11-13 December, Istanbul.
const FINALS_START = new Date('2026-12-11T00:00:00Z').getTime();

function diff(ms) {
  const d = Math.max(0, ms);
  return {
    days: Math.floor(d / 86400000),
    hours: Math.floor((d % 86400000) / 3600000),
    mins: Math.floor((d % 3600000) / 60000),
    secs: Math.floor((d % 60000) / 1000),
  };
}

// A Liquipedia-style countdown strip: time remaining plus a row of team logos, pulled from
// the teams your dashboard has published. Tapping a logo opens that team's page; the button
// opens the live PMGC pill.
export default function PmgcCountdown() {
  const [left, setLeft] = useState(null);
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    const tick = () => setLeft(diff(FINALS_START - Date.now()));
    tick();
    const i = setInterval(tick, 1000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    fetch('/api/teams').then((r) => r.json()).then((d) => setTeams((d.teams || []).slice(0, 8))).catch(() => {});
  }, []);

  if (left && left.days === 0 && left.hours === 0 && left.mins === 0 && left.secs === 0) return null;
  const started = FINALS_START - Date.now() <= 0;

  return (
    <div className="pmcd">
      <div>
        <div className="meta">PMGC 2026<i className="pipe">/</i>Istanbul</div>
        <h3 style={{ margin: '4px 0 10px', fontSize: 20 }}>{started ? 'Grand Finals is live' : 'Grand Finals starts in'}</h3>
        {left && !started && (
          <div className="pmcd-time">
            <div className="pmcd-box"><b>{left.days}</b><span>Days</span></div>
            <div className="pmcd-box"><b>{String(left.hours).padStart(2, '0')}</b><span>Hrs</span></div>
            <div className="pmcd-box"><b>{String(left.mins).padStart(2, '0')}</b><span>Min</span></div>
            <div className="pmcd-box"><b>{String(left.secs).padStart(2, '0')}</b><span>Sec</span></div>
          </div>
        )}
        <div className="row" style={{ marginTop: 14 }}>
          <button className="chip" type="button" onClick={() => window.dispatchEvent(new Event('pmgc-open'))}>Live standings</button>
          <Link className="chip" href="/teams">All teams</Link>
        </div>
      </div>
      {teams.length > 0 && (
        <div className="pmlogos">
          {teams.map((t) => (
            <Link key={t.slug} href={`/teams/${t.slug}`} title={t.name}>
              {t.logo_url ? <img src={t.logo_url} alt={t.name} /> : <div style={{ display: 'grid', placeItems: 'center', height: '100%', fontSize: 12, fontWeight: 700 }}>{t.name.slice(0, 2).toUpperCase()}</div>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

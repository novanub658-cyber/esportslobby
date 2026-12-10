import { useEffect, useState } from 'react';
import { Tag } from './ui';

const nf = (n) => (n == null ? '—' : Math.round(n).toLocaleString('en-IN'));

// BGMI streamers table. Numbers come from /api/streamers (YouTube) and refresh every 30 seconds.
export default function StatsTable() {
  const [rows, setRows] = useState(null);
  const [failed, setFailed] = useState(false);
  const [up, setUp] = useState(0);
  const [now, setNow] = useState(0);
  const [sk, setSk] = useState('subs');

  useEffect(() => {
    let alive = true;
    const pull = async () => {
      try {
        const r = await fetch('/api/streamers', { cache: 'no-store' });
        if (!r.ok) throw new Error('bad');
        const d = await r.json();
        if (!Array.isArray(d.streamers) || !d.streamers.length) throw new Error('none');
        if (alive) { setRows(d.streamers); setUp(d.updated || Date.now()); setFailed(false); }
      } catch (e) {
        if (alive) setFailed(true);
      }
    };
    pull();
    setNow(Date.now());
    const a = setInterval(pull, 30000);
    const b = setInterval(() => setNow(Date.now()), 1000);
    return () => { alive = false; clearInterval(a); clearInterval(b); };
  }, []);

  if (!rows) {
    return <div className="c un2">{failed ? 'Live stats currently unavailable' : 'Loading…'}</div>;
  }
  const sorted = [...rows].sort((a, b) => (b[sk] || 0) - (a[sk] || 0));
  const th = (key, label) => (
    <th><button type="button" className={`sortb${sk === key ? ' on' : ''}`} onClick={() => setSk(key)}>{label}</button></th>
  );
  return (
    <>
      <p className="meta" style={{ margin: '-10px 0 14px' }}>
        <span className="dot" /> {failed ? 'Showing last known numbers' : 'Live from YouTube'}<i className="pipe">/</i>updated {up && now ? Math.max(0, Math.floor((now - up) / 1000)) : 0}s ago
      </p>
      <div className="c tw">
        <table>
          <thead><tr><th>Creator</th><th>Game</th>{th('subs', 'YT subs')}{th('views', 'YT views')}{th('videos', 'Videos')}</tr></thead>
          <tbody>
            {sorted.map((s) => (
              <tr key={s.id}>
                <td>
                  <a href={s.url} target="_blank" rel="noopener noreferrer"><b>{s.name}</b></a>
                  <div className="meta">🇮🇳 India</div>
                </td>
                <td><Tag game="bgmi" /></td>
                <td>{nf(s.subs)}</td>
                <td>{nf(s.views)}</td>
                <td>{nf(s.videos)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

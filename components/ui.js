import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useGames } from './Games';

export function Tag({ game }) {
  const g = useGames()[game];
  return g ? <span className="tag" style={{ '--gc': g.color }}>{g.name}</span> : null;
}

function ago(ts, now) {
  const s = Math.max(0, Math.floor((now - ts) / 1000));
  if (s < 60) return s + ' secs ago';
  const m = Math.floor(s / 60);
  if (m < 60) return m + (m === 1 ? ' min' : ' mins') + ' ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + (h === 1 ? ' hour' : ' hours') + ' ago';
  const d = Math.floor(h / 24);
  return d + (d === 1 ? ' day' : ' days') + ' ago';
}

// Shows "2 mins ago" and keeps counting up while the page is open.
export function TimeAgo({ ts }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const i = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(i);
  }, []);
  return <span>{now ? ago(new Date(ts).getTime(), now) : ts.slice(0, 10)}</span>;
}

export function PostCard({ p }) {
  return (
    <Link href={`/post/${p.slug || p.id}`} className="c post">
      {p.image && <img className="thumb" src={p.image} alt="" loading="lazy" />}
      <div className="meta">{p.type}</div>
      <h3>{p.title}</h3>
      <div className="foot">
        <span><TimeAgo ts={p.publishedAt} /> · {p.author}</span>
        <Tag game={p.game} />
      </div>
    </Link>
  );
}

export function BackLink({ href = '/' }) {
  return <Link className="back" href={href}>← Back</Link>;
}

// Game box with a picture and one light travelling around its border.
export function GameCard({ k, i, count }) {
  const g = useGames()[k];
  const ref = useRef(null);
  const [d, setD] = useState(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) return;
      const r = Math.min(14, w / 2, h / 2);
      setD({ w, h, r, P: 2 * (w + h) - 8 * r + 2 * Math.PI * r });
    };
    fit();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <Link ref={ref} href={`/posts?game=${k}`} className="c gc" style={{ '--gd': `${i * 70}ms` }}>
      {d && (
        <svg
          className="bm"
          aria-hidden="true"
          style={{ '--d': `${-i * 0.9}s`, '--lc': g.color, '--p': d.P.toFixed(1), '--dur': `${(d.P / 240).toFixed(2)}s` }}
        >
          <rect className="t" width={d.w} height={d.h} rx={d.r} ry={d.r} />
          <rect className="h" width={d.w} height={d.h} rx={d.r} ry={d.r} />
        </svg>
      )}
      <div className="gcart">
        {g.img ? <img src={g.img} alt="" loading="lazy" /> : <div className="gcart-fallback" style={{ background: `linear-gradient(135deg,${g.color},#1a1a1a)` }} />}
        <i className="gcbadge" style={{ background: g.color, '--bc': g.color }}>{g.name.slice(0, 2).toUpperCase()}</i>
      </div>
      <div className="gcbody">
        <b>{g.name}</b>
        <span className="meta">{count} posts</span>
      </div>
    </Link>
  );
}

export function ContactForm() {
  const [msg, setMsg] = useState('');
  return (
    <div className="c" style={{ maxWidth: 520 }}>
      <input placeholder="Your name" />
      <input placeholder="Email" />
      <textarea rows="4" placeholder="Message" />
      <button className="btn" type="button" onClick={() => setMsg('Thanks! This form is a demo and doesn’t send yet.')}>Send message</button>
      <p className="note">{msg}</p>
    </div>
  );
}

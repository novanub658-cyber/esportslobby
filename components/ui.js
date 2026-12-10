import Link from 'next/link';
import { useEffect, useState } from 'react';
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

// One row in the match feed. Numbered like a scoreboard, not a photo card.
export function PostCard({ p, n }) {
  return (
    <Link href={`/post/${p.slug || p.id}`} className="feedrow">
      <span className="feedrow-n tabular">{String(n ?? '').padStart(2, '0')}</span>
      {p.image ? <img className="thumb" src={p.image} alt="" loading="lazy" /> : <span />}
      <span>
        <span className="feedrow-title">{p.title}</span>
        <span className="feedrow-meta">
          <span>{p.type}</span><span className="pipe">/</span>
          <TimeAgo ts={p.publishedAt} /><span className="pipe">/</span>
          <span>{p.author}</span>
        </span>
      </span>
      <span className="feedrow-tag"><Tag game={p.game} /></span>
    </Link>
  );
}

export function BackLink({ href = '/' }) {
  return <Link className="back" href={href}>Back</Link>;
}

// Game tier badge, broadcast-scoreboard style: colour-coded initial badge + name + count.
export function GameCard({ k, count }) {
  const g = useGames()[k];
  return (
    <Link href={`/posts?game=${k}`} className="gc" style={{ '--gc': g.color }}>
      <i className="gcbadge" style={{ background: g.color }}>{g.name.slice(0, 2).toUpperCase()}</i>
      <span className="gcbody">
        <b>{g.name}</b>
        <span className="meta">{count} posts</span>
      </span>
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

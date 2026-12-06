import { useState } from 'react';
import Link from 'next/link';
import { api } from '../../lib/api';
import s from '../../styles/admin.module.css';

const GAMES = [
  ['bgmi', 'BGMI'], ['pubg', 'PUBG'], ['gta6', 'GTA 6'], ['valo', 'Valorant'], ['ff', 'Free Fire'], ['coc', 'Clash of Clans'],
];

// Lets the owner/editor pick which games to pull news for, review results, and turn one into
// a draft article (opened in the same editor used for every other article).
export default function NewsImport({ writeUrl }) {
  const [picked, setPicked] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [results, setResults] = useState(null);
  const [importingUrl, setImportingUrl] = useState(null);
  const [importedId, setImportedId] = useState(null);

  const toggle = (g) => setPicked((p) => (p.includes(g) ? p.filter((x) => x !== g) : [...p, g]));

  const search = async () => {
    if (!picked.length) { setErr('Choose at least one game first.'); return; }
    setBusy(true); setErr(''); setResults(null); setImportedId(null);
    try {
      const r = await api('GET', `/api/admin/news-import?games=${picked.join(',')}`);
      setResults(r.results);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  const importOne = async (item) => {
    setImportingUrl(item.url); setErr(''); setImportedId(null);
    try {
      const r = await api('POST', '/api/admin/news-import', item);
      setImportedId(r.id);
      setResults((rs) => rs.map((x) => (x.url === item.url ? { ...x, imported: true } : x)));
    } catch (e) { setErr(e.message); }
    setImportingUrl(null);
  };

  return (
    <div className={s.panel}>
      <h2>Import News</h2>
      <p className={s.muted} style={{ marginTop: 0 }}>
        Pick which games to search. Each result becomes a draft with the source linked — rewrite it, add a picture
        and a region, then Save, Submit or Publish exactly as with any other article. Nothing here is published automatically.
      </p>
      {err && <div className={s.err}>{err}</div>}
      {importedId && (
        <div className={s.ok}>Draft created. <Link href={`${writeUrl}?id=${importedId}`} style={{ color: '#86efac', textDecoration: 'underline' }}>Open it to edit and publish</Link>.</div>
      )}

      <div className={s.gamepick}>
        {GAMES.map(([g, label]) => (
          <label key={g}><input type="checkbox" checked={picked.includes(g)} onChange={() => toggle(g)} />{label}</label>
        ))}
      </div>
      <button className={s.btn} type="button" disabled={busy} onClick={search}>{busy ? 'Searching…' : 'Search news'}</button>

      {results && (
        <div style={{ marginTop: 18 }}>
          {results.length === 0 ? <p className={s.muted}>No recent stories found for the games you picked.</p> : results.map((item) => (
            <div key={item.url} className={s.newsitem}>
              <div style={{ minWidth: 0 }}>
                <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ color: '#fff', fontWeight: 700 }}>{item.title}</a>
                <div className="src">{item.source_name}{item.published_at ? ` · ${item.published_at.slice(0, 10)}` : ''}</div>
                {item.snippet && <p>{item.snippet}</p>}
              </div>
              <button
                className={item.imported ? s.ghost : s.btn}
                type="button"
                disabled={item.imported || importingUrl === item.url}
                onClick={() => importOne(item)}
                style={{ flexShrink: 0 }}
              >
                {item.imported ? 'Already imported' : importingUrl === item.url ? 'Importing…' : 'Import as draft'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { api } from '../../lib/api';
import { STATUS_LABEL } from '../../lib/articles';
import { LocalTime } from './AdminShell';
import s from '../../styles/admin.module.css';

// List of articles. The owner also gets quick buttons for approve, reject and delete.
export default function ArticleTable({ rows, owner, editUrl }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const run = async (fn) => {
    setBusy(true); setErr('');
    try { await fn(); await router.replace(router.asPath); } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const quick = (r, action, note) => run(() => api('PATCH', '/api/admin/articles', { id: r.id, action, note, quick: true }));
  const reject = (r) => {
    const note = window.prompt('Why is this article rejected? The editor will see this note.');
    if (note && note.trim()) quick(r, 'reject', note);
  };
  const del = (r) => { if (window.confirm(`Delete “${r.title}” for good?`)) run(() => api('DELETE', '/api/admin/articles', { id: r.id })); };

  if (!rows.length) return <div className={s.panel}><p className={s.muted} style={{ margin: 0 }}>No articles here yet.</p></div>;
  return (
    <div className={s.panel}>
      {err && <div className={s.err}>{err}</div>}
      <table className={s.table}>
        <thead><tr><th>Headline</th><th>Category</th><th>Region</th><th>Status</th>{owner && <th>Author</th>}<th>Updated</th><th></th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td><Link href={`${editUrl}?id=${r.id}`} style={{ color: '#fff', fontWeight: 700 }}>{r.title}</Link>
                {!owner && r.status === 'rejected' && r.review_note && <div className={s.muted} style={{ fontSize: 12 }}>Note: {r.review_note}</div>}</td>
              <td>{r.category ? <><i className={s.swatch} style={{ background: r.category.color }} />{r.category.name}</> : '—'}</td>
              <td>{r.region === 'india' ? 'India' : 'Global'}</td>
              <td><span className={`${s.badge} ${s[r.status]}`}>{STATUS_LABEL[r.status]}</span></td>
              {owner && <td className={s.muted}>{r.author_name}</td>}
              <td><LocalTime iso={r.updated_at} /></td>
              <td>
                <div className={s.row} style={{ justifyContent: 'flex-end' }}>
                  <Link className={s.ghost} href={`${editUrl}?id=${r.id}`}>{owner ? 'Edit' : 'Open'}</Link>
                  {owner && r.status === 'pending' && <button className={s.btn} style={{ padding: '8px 12px' }} disabled={busy} onClick={() => quick(r, 'publish')}>Approve</button>}
                  {owner && r.status === 'pending' && <button className={`${s.ghost} ${s.danger}`} disabled={busy} onClick={() => reject(r)}>Reject</button>}
                  {owner && r.status === 'published' && <button className={s.ghost} disabled={busy} onClick={() => quick(r, 'unpublish')}>Unpublish</button>}
                  {owner && (r.status === 'unpublished' || r.status === 'draft') && <button className={s.ghost} disabled={busy} onClick={() => quick(r, 'publish')}>Publish</button>}
                  {owner && <button className={`${s.ghost} ${s.danger}`} disabled={busy} onClick={() => del(r)}>Delete</button>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

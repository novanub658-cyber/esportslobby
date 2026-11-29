import Link from 'next/link';
import AdminShell from '../../../components/admin/AdminShell';
import { withRole } from '../../../lib/auth';
import s from '../../../styles/admin.module.css';

const nf = (n) => Number(n || 0).toLocaleString('en-IN');

function Bars({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.views));
  return rows.length === 0 ? <p className={s.muted} style={{ margin: 0 }}>No views yet.</p> : rows.map((r) => (
    <div key={r.label} className={s.barrow}>
      <span>{r.label}</span><div className={s.bar}><i style={{ width: `${(r.views / max) * 100}%` }} /></div><span className={s.num}>{nf(r.views)}</span>
    </div>
  ));
}

export default function Analytics({ me, totals, top, byCategory, byRegion }) {
  return (
    <AdminShell me={me} title="Analytics">
      <div className={s.cards}>
        <div className={s.card}><small>Total views</small><b>{nf(totals.views)}</b></div>
        <div className={s.card}><small>Published articles</small><b>{totals.published}</b></div>
        <div className={s.card}><small>Average views per article</small><b>{nf(totals.average)}</b></div>
      </div>
      <div className={s.panel}>
        <h2>Most viewed articles</h2>
        {top.length === 0 ? <p className={s.muted} style={{ margin: 0 }}>No published articles yet.</p> : (
          <table className={s.table}>
            <thead><tr><th>Headline</th><th>Category</th><th>Region</th><th className={s.num}>Views</th></tr></thead>
            <tbody>{top.map((a) => (
              <tr key={a.id}><td><Link href={`/admin/owner/edit?id=${a.id}`} style={{ color: '#fff' }}>{a.title}</Link></td><td>{a.category || '—'}</td><td>{a.region === 'india' ? 'India' : 'Global'}</td><td className={s.num}>{nf(a.views)}</td></tr>
            ))}</tbody>
          </table>
        )}
      </div>
      <div className={s.panel}><h2>Views by category</h2><Bars rows={byCategory} /></div>
      <div className={s.panel}><h2>Views by region</h2><Bars rows={byRegion} /></div>
      <p className={s.muted} style={{ fontSize: 13 }}>Views count one visit to an article page per browser session.</p>
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['owner'], async (ctx, { supabase }) => {
  const { data } = await supabase.from('articles').select('id,title,views,region,category:categories(name)').eq('status', 'published');
  const list = (data || []).map((a) => ({ id: a.id, title: a.title, views: Number(a.views) || 0, region: a.region, category: a.category && a.category.name }));
  const sum = (key) => {
    const m = {};
    list.forEach((a) => { const k = key(a); m[k] = (m[k] || 0) + a.views; });
    return Object.entries(m).map(([label, views]) => ({ label, views })).sort((a, b) => b.views - a.views);
  };
  const views = list.reduce((t, a) => t + a.views, 0);
  return {
    props: {
      totals: { views, published: list.length, average: list.length ? Math.round(views / list.length) : 0 },
      top: [...list].sort((a, b) => b.views - a.views).slice(0, 10),
      byCategory: sum((a) => a.category || 'No category'),
      byRegion: sum((a) => (a.region === 'india' ? 'India' : 'Global')),
    },
  };
});

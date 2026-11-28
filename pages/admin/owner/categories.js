import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminShell from '../../../components/admin/AdminShell';
import { withRole } from '../../../lib/auth';
import { api } from '../../../lib/api';
import s from '../../../styles/admin.module.css';

const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
const blank = { id: null, name: '', slug: '', color: '#f97316', sort_order: 0 };

export default function Categories({ me, categories }) {
  const router = useRouter();
  const [f, setF] = useState(blank);
  const [slugTouched, setSlugTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const editing = !!f.id;

  const done = async (text) => { setMsg(text); setF(blank); setSlugTouched(false); await router.replace(router.asPath); };

  const save = async () => {
    setBusy(true); setErr(''); setMsg('');
    try {
      if (editing) { await api('PATCH', '/api/admin/categories', f); await done('Category updated.'); }
      else { await api('POST', '/api/admin/categories', f); await done('Category added.'); }
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  const del = async (c) => {
    if (!window.confirm(`Delete the category “${c.name}”?`)) return;
    setBusy(true); setErr(''); setMsg('');
    try { await api('DELETE', '/api/admin/categories', { id: c.id }); await done('Category deleted.'); }
    catch (e) { setErr(e.message); }
    setBusy(false);
  };

  return (
    <AdminShell me={me} title="Categories">
      <div className={s.panel}>
        <h2>{editing ? 'Edit category' : 'Add a game category'}</h2>
        <p className={s.muted} style={{ marginTop: 0 }}>Editors can only pick from this list. Categories are separate from the India / Global region.</p>
        {err && <div className={s.err}>{err}</div>}
        {msg && <div className={s.ok}>{msg}</div>}
        <div className={s.field}>
          <label htmlFor="cn">Name</label>
          <input id="cn" className={s.input} value={f.name} maxLength={40} placeholder="For example: Valorant"
            onChange={(e) => setF({ ...f, name: e.target.value, slug: editing || slugTouched ? f.slug : slugify(e.target.value) })} />
        </div>
        <div className={s.field}>
          <label htmlFor="cs">Short name for links {editing && '(cannot be changed)'}</label>
          <input id="cs" className={s.input} value={f.slug} disabled={editing} maxLength={30}
            onChange={(e) => { setSlugTouched(true); setF({ ...f, slug: slugify(e.target.value) }); }} />
        </div>
        <div className={s.row}>
          <div className={s.field}>
            <label htmlFor="cc">Colour</label>
            <input id="cc" type="color" value={f.color} onChange={(e) => setF({ ...f, color: e.target.value })} style={{ width: 70, height: 42, background: 'none', border: '1px solid #2c2c32', borderRadius: 10 }} />
          </div>
          <div className={s.field}>
            <label htmlFor="co">Order</label>
            <input id="co" className={s.input} type="number" style={{ width: 100 }} value={f.sort_order} onChange={(e) => setF({ ...f, sort_order: e.target.value })} />
          </div>
        </div>
        <div className={s.row}>
          <button className={s.btn} type="button" disabled={busy || !f.name || !f.slug} onClick={save}>{editing ? 'Save changes' : 'Add category'}</button>
          {editing && <button className={s.ghost} type="button" onClick={() => { setF(blank); setSlugTouched(false); }}>Cancel</button>}
        </div>
      </div>

      <div className={s.panel}>
        <h2>All categories</h2>
        {categories.length === 0 ? <p className={s.muted}>No categories yet.</p> : (
          <table className={s.table}>
            <thead><tr><th>Name</th><th>Short name</th><th>Articles</th><th>Order</th><th></th></tr></thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td><i className={s.swatch} style={{ background: c.color }} />{c.name}</td>
                  <td className={s.muted}>{c.slug}</td>
                  <td>{c.articles}</td>
                  <td>{c.sort_order}</td>
                  <td>
                    <div className={s.row} style={{ justifyContent: 'flex-end' }}>
                      <button className={s.ghost} type="button" onClick={() => { setF({ id: c.id, name: c.name, slug: c.slug, color: c.color, sort_order: c.sort_order }); setErr(''); setMsg(''); window.scrollTo(0, 0); }}>Edit</button>
                      <button className={`${s.ghost} ${s.danger}`} type="button" disabled={busy} onClick={() => del(c)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['owner'], async (ctx, { supabase }) => {
  const { data: cats } = await supabase.from('categories').select('id,name,slug,color,sort_order').order('sort_order').order('name');
  const { data: arts } = await supabase.from('articles').select('category_id');
  const used = {};
  (arts || []).forEach((a) => { used[a.category_id] = (used[a.category_id] || 0) + 1; });
  return { props: { categories: (cats || []).map((c) => ({ ...c, articles: used[c.id] || 0 })) } };
});

import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminShell from '../../../components/admin/AdminShell';
import { withRole } from '../../../lib/auth';
import { uploadImage } from '../../../lib/upload';
import { api } from '../../../lib/api';
import s from '../../../styles/admin.module.css';

export default function OwnerMedia({ me, items }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pick = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    setBusy(true); setErr('');
    try { await uploadImage(file, me.id); await router.replace(router.asPath); } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  const del = async (m) => {
    if (!window.confirm('Delete this picture? Articles that use it will show a broken image.')) return;
    setBusy(true); setErr('');
    try { await api('DELETE', '/api/admin/media', { id: m.id }); await router.replace(router.asPath); } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return (
    <AdminShell me={me} title="Media Library">
      {err && <div className={s.err}>{err}</div>}
      <div className={s.row} style={{ marginBottom: 16 }}>
        <label className={s.btn} style={{ cursor: 'pointer' }}>{busy ? 'Working…' : 'Upload picture'}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pick} disabled={busy} /></label>
        <span className={s.muted}>Everything uploaded by you and your editors.</span>
      </div>
      {items.length === 0 ? <div className={s.panel}><p className={s.muted} style={{ margin: 0 }}>No pictures yet.</p></div> : (
        <div className={s.media}>
          {items.map((m) => (
            <figure key={m.id}><img src={m.url} alt="" />
              <figcaption><span>{m.created_at.slice(0, 10)}</span>
                <button type="button" className={`${s.ghost} ${s.danger}`} style={{ padding: '4px 8px' }} disabled={busy} onClick={() => del(m)}>Delete</button></figcaption></figure>
          ))}
        </div>
      )}
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['owner'], async (ctx, { supabase }) => {
  const { data } = await supabase.from('media').select('id,url,created_at').order('created_at', { ascending: false }).limit(200);
  return { props: { items: data || [] } };
});

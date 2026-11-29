import { useState } from 'react';
import AdminShell from '../../../components/admin/AdminShell';
import { withRole } from '../../../lib/auth';
import { api } from '../../../lib/api';
import s from '../../../styles/admin.module.css';

export default function Settings({ me, topics }) {
  const [text, setText] = useState(topics.join(', '));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const save = async () => {
    setBusy(true); setMsg(''); setErr('');
    try {
      const r = await api('PATCH', '/api/admin/settings', { trending_topics: text.split(',') });
      setText(r.topics.join(', ')); setMsg('Saved. The home page updates within a minute.');
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <AdminShell me={me} title="Settings">
      <div className={s.panel} style={{ maxWidth: 560 }}>
        <h2>Trending topics</h2>
        <p className={s.muted} style={{ marginTop: 0 }}>Shown as buttons under “Trending” on the home page. A visitor who taps one sees articles that have that tag. Separate topics with commas (up to 8).</p>
        {err && <div className={s.err}>{err}</div>}
        {msg && <div className={s.ok}>{msg}</div>}
        <div className={s.field}>
          <label htmlFor="tt">Topics</label>
          <input id="tt" className={s.input} value={text} onChange={(e) => setText(e.target.value)} placeholder="PMGC 2026, CEGC 2026" />
        </div>
        <button className={s.btn} type="button" disabled={busy} onClick={save}>Save</button>
      </div>
      <div className={s.panel} style={{ maxWidth: 560 }}>
        <h2>Other settings</h2>
        <p className={s.muted} style={{ margin: 0 }}>Game categories are under Categories. Ads are controlled in Vercel with the AdSense settings. Admins are under Manage Admins.</p>
      </div>
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['owner'], async (ctx, { supabase }) => {
  const { data } = await supabase.from('settings').select('value').eq('key', 'public').maybeSingle();
  const t = data && data.value && data.value.trending_topics;
  return { props: { topics: Array.isArray(t) ? t : [] } };
});

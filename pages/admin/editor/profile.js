import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminShell from '../../../components/admin/AdminShell';
import { withRole } from '../../../lib/auth';
import { supabaseBrowser } from '../../../lib/supabase/browser';
import s from '../../../styles/admin.module.css';

export default function Profile({ me, displayName }) {
  const router = useRouter();
  const [name, setName] = useState(displayName);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const save = async () => {
    setBusy(true); setMsg(''); setErr('');
    const n = name.trim().slice(0, 60);
    if (!n) { setErr('Enter a name.'); setBusy(false); return; }
    const { error } = await supabaseBrowser().from('profiles').update({ display_name: n }).eq('id', me.id);
    if (error) setErr(error.message); else { setMsg('Saved.'); await router.replace(router.asPath); }
    setBusy(false);
  };
  return (
    <AdminShell me={me} title="Profile">
      <div className={s.panel} style={{ maxWidth: 480 }}>
        {err && <div className={s.err}>{err}</div>}
        {msg && <div className={s.ok}>{msg}</div>}
        <div className={s.field}><label>Email</label><input className={s.input} value={me.email} disabled /></div>
        <div className={s.field}><label htmlFor="dn">Display name</label>
          <input id="dn" className={s.input} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <button className={s.btn} type="button" disabled={busy} onClick={save}>Save</button>
      </div>
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['editor'], async (ctx, { profile }) => ({
  props: { displayName: profile.display_name || '' },
}));

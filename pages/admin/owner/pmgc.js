import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminShell, { LocalTime } from '../../../components/admin/AdminShell';
import PmgcForm from '../../../components/admin/PmgcForm';
import { withRole } from '../../../lib/auth';
import { adminClient } from '../../../lib/supabase/admin';
import { api } from '../../../lib/api';
import s from '../../../styles/admin.module.css';

export default function OwnerPmgc({ me, pending, live }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const refresh = () => router.replace(router.asPath);

  const approve = async (r) => {
    setBusy(true); setErr('');
    try { await api('PATCH', '/api/admin/pmgc', { id: r.id, action: 'approve' }); await refresh(); } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const reject = async (r) => {
    const note = window.prompt('Why is this update rejected? The editor will see this note.');
    if (!note || !note.trim()) return;
    setBusy(true); setErr('');
    try { await api('PATCH', '/api/admin/pmgc', { id: r.id, action: 'reject', note }); await refresh(); } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  return (
    <AdminShell me={me} title="PMGC Updates">
      {err && <div className={s.err}>{err}</div>}

      <div className={s.panel}>
        <h2>Pending from editors</h2>
        {pending.length === 0 ? <p className={s.muted} style={{ margin: 0 }}>Nothing waiting for review.</p> : pending.map((r) => (
          <div key={r.id} className={s.panel} style={{ background: '#0b0b0d' }}>
            <div className={s.row} style={{ justifyContent: 'space-between', marginBottom: 8 }}>
              <b>{r.stage_name} · {r.matches} matches · {(r.rows || []).length} teams</b>
              <span className={s.muted}>By {r.profiles ? r.profiles.email : 'unknown'} · <LocalTime iso={r.created_at} /></span>
            </div>
            <table className={s.table}>
              <thead><tr><th>#</th><th>Team</th><th>MP</th><th>PP</th><th>EP</th><th>Total</th></tr></thead>
              <tbody>{(r.rows || []).map((row, i) => (
                <tr key={i}><td>{row.rank}</td><td>{row.team}</td><td>{row.mp}</td><td>{row.pp}</td><td>{row.ep}</td><td>{row.total}</td></tr>
              ))}</tbody>
            </table>
            <div className={s.row} style={{ marginTop: 10 }}>
              <button className={s.btn} disabled={busy} onClick={() => approve(r)}>Approve and publish</button>
              <button className={`${s.ghost} ${s.danger}`} disabled={busy} onClick={() => reject(r)}>Reject</button>
            </div>
          </div>
        ))}
      </div>

      <PmgcForm isOwner onDone={refresh} />

      <div className={s.panel}>
        <h2>Currently live on the site</h2>
        {!live || !live.stages || !live.stages.length ? (
          <p className={s.muted} style={{ margin: 0 }}>Nothing published yet. The PMGC pill falls back to reading Liquipedia until something is published here.</p>
        ) : (
          <table className={s.table}>
            <thead><tr><th>Stage</th><th>Matches</th><th>Teams</th></tr></thead>
            <tbody>{live.stages.map((st) => <tr key={st.name}><td>{st.name}</td><td>{st.matches}</td><td>{st.rows.length}</td></tr>)}</tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['owner'], async () => {
  const admin = adminClient();
  const { data: pending } = await admin.from('pmgc_submissions')
    .select('*, profiles:submitted_by(email)').eq('status', 'pending').order('created_at', { ascending: false });
  const { data: settings } = await admin.from('settings').select('value').eq('key', 'pmgc').maybeSingle();
  return { props: { pending: pending || [], live: (settings && settings.value) || null } };
});

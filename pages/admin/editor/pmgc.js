import AdminShell, { LocalTime } from '../../../components/admin/AdminShell';
import PmgcForm from '../../../components/admin/PmgcForm';
import { withRole } from '../../../lib/auth';
import { api } from '../../../lib/api';
import { useRouter } from 'next/router';
import { useState } from 'react';
import s from '../../../styles/admin.module.css';

export default function EditorPmgc({ me, rows }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const refresh = () => router.replace(router.asPath);
  const remove = async (r) => {
    if (!window.confirm('Remove this update?')) return;
    setBusy(true);
    try { await api('DELETE', '/api/admin/pmgc', { id: r.id }); await refresh(); } catch (e) { window.alert(e.message); }
    setBusy(false);
  };
  return (
    <AdminShell me={me} title="PMGC Updates">
      <PmgcForm isOwner={false} onDone={refresh} />
      <div className={s.panel}>
        <h2>Your updates</h2>
        {rows.length === 0 ? <p className={s.muted} style={{ margin: 0 }}>You have not submitted anything yet.</p> : (
          <table className={s.table}>
            <thead><tr><th>Stage</th><th>Teams</th><th>Status</th><th>Sent</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.stage_name}</td>
                  <td>{(r.rows || []).length}</td>
                  <td><span className={`${s.badge} ${r.status === 'approved' ? s.approved : r.status === 'rejected' ? s.rejected : s.pending}`}>{r.status}</span>
                    {r.status === 'rejected' && r.review_note && <div className={s.muted} style={{ fontSize: 12 }}>Note: {r.review_note}</div>}</td>
                  <td><LocalTime iso={r.created_at} /></td>
                  <td>{r.status !== 'approved' && <button className={`${s.ghost} ${s.danger}`} disabled={busy} onClick={() => remove(r)}>Remove</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['editor'], async (ctx, { supabase, profile }) => {
  const { data } = await supabase.from('pmgc_submissions').select('*').eq('submitted_by', profile.id).order('created_at', { ascending: false }).limit(50);
  return { props: { rows: data || [] } };
});

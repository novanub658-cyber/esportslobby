import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminShell, { LocalTime } from '../../../components/admin/AdminShell';
import MvpForm from '../../../components/admin/MvpForm';
import { withRole } from '../../../lib/auth';
import { adminClient } from '../../../lib/supabase/admin';
import { api } from '../../../lib/api';
import s from '../../../styles/admin.module.css';

export default function OwnerMvps({ me, pending, live }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const refresh = () => router.replace(router.asPath);
  const act = async (id, action, note) => { setBusy(true); try { await api('PATCH', '/api/admin/mvps', { id, action, note }); await refresh(); } catch (e) { window.alert(e.message); } setBusy(false); };
  const reject = (r) => { const note = window.prompt('Why is this rejected?'); if (note && note.trim()) act(r.id, 'reject', note); };
  const del = async (id) => { if (window.confirm('Remove this entry?')) { setBusy(true); try { await api('DELETE', '/api/admin/mvps', { id }); await refresh(); } catch (e) { window.alert(e.message); } setBusy(false); } };

  return (
    <AdminShell me={me} title="MVP List">
      <div className={s.panel}>
        <h2>Pending from editors</h2>
        {pending.length === 0 ? <p className={s.muted} style={{ margin: 0 }}>Nothing waiting.</p> : pending.map((r) => (
          <div key={r.id} className={s.row} style={{ justifyContent: 'space-between', borderBottom: '1px solid #1d1d22', padding: '10px 0' }}>
            <span>{r.player_name} ({r.team_name || '—'}) · {r.scope}{r.note ? ` · ${r.note}` : ''}</span>
            <span className={s.row}><button className={s.btn} style={{ padding: '7px 10px' }} disabled={busy} onClick={() => act(r.id, 'approve')}>Approve</button><button className={`${s.ghost} ${s.danger}`} disabled={busy} onClick={() => reject(r)}>Reject</button></span>
          </div>
        ))}
      </div>
      <MvpForm me={me} isOwner onDone={refresh} />
      <div className={s.panel}>
        <h2>Published</h2>
        {live.length === 0 ? <p className={s.muted} style={{ margin: 0 }}>None yet.</p> : (
          <table className={s.table}><thead><tr><th>Player</th><th>Team</th><th>Scope</th><th></th></tr></thead>
            <tbody>{live.map((r) => (
              <tr key={r.id}><td>{r.player_name}</td><td>{r.team_name || '—'}</td><td>{r.scope}</td>
                <td><button className={s.ghost} disabled={busy} onClick={() => del(r.id)}>Remove</button></td></tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['owner'], async () => {
  const admin = adminClient();
  const { data: pending } = await admin.from('pmgc_mvps').select('*').eq('status', 'pending').order('created_at', { ascending: false });
  const { data: live } = await admin.from('pmgc_mvps').select('*').eq('status', 'published').order('created_at', { ascending: false });
  return { props: { pending: pending || [], live: live || [] } };
});

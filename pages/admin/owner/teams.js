import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminShell from '../../../components/admin/AdminShell';
import TeamForm from '../../../components/admin/TeamForm';
import { withRole } from '../../../lib/auth';
import { adminClient } from '../../../lib/supabase/admin';
import s from '../../../styles/admin.module.css';

export default function OwnerTeams({ me, rows }) {
  const router = useRouter();
  const [editing, setEditing] = useState(null);
  const refresh = () => { setEditing(null); router.replace(router.asPath); };
  const row = editing && rows.find((r) => r.id === editing);
  return (
    <AdminShell me={me} title="Teams">
      <TeamForm key={editing || 'new'} me={me} isOwner initial={row} onDone={refresh} />
      <div className={s.panel}>
        <h2>All teams</h2>
        {rows.length === 0 ? <p className={s.muted} style={{ margin: 0 }}>No teams yet.</p> : (
          <table className={s.table}>
            <thead><tr><th></th><th>Name</th><th>Region</th><th>Players</th><th>Status</th><th>By</th><th></th></tr></thead>
            <tbody>{rows.map((t) => (
              <tr key={t.id}>
                <td>{t.logo_url ? <img src={t.logo_url} alt="" style={{ width: 32, height: 32, borderRadius: 8, objectFit: 'cover' }} /> : '—'}</td>
                <td><b>{t.name}</b></td><td>{t.region || '—'}</td><td>{(t.pmgc_players || []).length}</td>
                <td><span className={`${s.badge} ${s[t.status]}`}>{t.status}</span></td>
                <td className={s.muted}>{t.author || ''}</td>
                <td><button className={s.ghost} onClick={() => setEditing(t.id)}>Edit</button></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['owner'], async () => {
  const admin = adminClient();
  const { data } = await admin.from('pmgc_teams').select('*, pmgc_players(*), profiles:submitted_by(email)').order('created_at', { ascending: false });
  const rows = (data || []).map((t) => ({ ...t, players: t.pmgc_players, author: t.profiles && t.profiles.email }));
  return { props: { rows } };
});

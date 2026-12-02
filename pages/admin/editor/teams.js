import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminShell, { LocalTime } from '../../../components/admin/AdminShell';
import TeamForm from '../../../components/admin/TeamForm';
import { withRole } from '../../../lib/auth';
import s from '../../../styles/admin.module.css';

export default function EditorTeams({ me, rows }) {
  const router = useRouter();
  const [editing, setEditing] = useState(null);
  const refresh = () => { setEditing(null); router.replace(router.asPath); };
  const row = editing && rows.find((r) => r.id === editing);
  return (
    <AdminShell me={me} title="Teams">
      <TeamForm key={editing || 'new'} me={me} isOwner={false} initial={row} onDone={refresh} />
      <div className={s.panel}>
        <h2>Your teams</h2>
        {rows.length === 0 ? <p className={s.muted} style={{ margin: 0 }}>You have not added a team yet.</p> : (
          <table className={s.table}>
            <thead><tr><th>Name</th><th>Status</th><th>Updated</th><th></th></tr></thead>
            <tbody>{rows.map((t) => (
              <tr key={t.id}>
                <td>{t.name}</td>
                <td><span className={`${s.badge} ${s[t.status]}`}>{t.status}</span>
                  {t.status === 'rejected' && t.review_note && <div className={s.muted} style={{ fontSize: 12 }}>Note: {t.review_note}</div>}</td>
                <td><LocalTime iso={t.updated_at} /></td>
                <td><button className={s.ghost} onClick={() => setEditing(t.id)}>{['draft', 'pending', 'rejected'].includes(t.status) ? 'Edit' : 'View'}</button></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['editor'], async (ctx, { supabase, profile }) => {
  const { data } = await supabase.from('pmgc_teams').select('*, pmgc_players(*)').eq('submitted_by', profile.id).order('updated_at', { ascending: false });
  return { props: { rows: (data || []).map((t) => ({ ...t, players: t.pmgc_players })) } };
});

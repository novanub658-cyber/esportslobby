import MvpForm from '../../../components/admin/MvpForm';
import AdminShell, { LocalTime } from '../../../components/admin/AdminShell';
import { withRole } from '../../../lib/auth';
import { useRouter } from 'next/router';
import s from '../../../styles/admin.module.css';

export default function EditorMvps({ me, rows }) {
  const router = useRouter();
  return (
    <AdminShell me={me} title="MVP List">
      <MvpForm me={me} isOwner={false} onDone={() => router.replace(router.asPath)} />
      <div className={s.panel}>
        <h2>Your submissions</h2>
        {rows.length === 0 ? <p className={s.muted} style={{ margin: 0 }}>Nothing submitted yet.</p> : (
          <table className={s.table}><thead><tr><th>Player</th><th>Scope</th><th>Status</th><th>Sent</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id}><td>{r.player_name}</td><td>{r.scope}</td>
                <td><span className={`${s.badge} ${r.status === 'published' ? s.approved : r.status === 'rejected' ? s.rejected : s.pending}`}>{r.status}</span>
                  {r.status === 'rejected' && r.review_note && <div className={s.muted} style={{ fontSize: 12 }}>Note: {r.review_note}</div>}</td>
                <td><LocalTime iso={r.created_at} /></td></tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['editor'], async (ctx, { supabase, profile }) => {
  const { data } = await supabase.from('pmgc_mvps').select('*').eq('submitted_by', profile.id).order('created_at', { ascending: false }).limit(50);
  return { props: { rows: data || [] } };
});

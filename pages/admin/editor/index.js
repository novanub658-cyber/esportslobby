import AdminShell from '../../../components/admin/AdminShell';
import { withRole } from '../../../lib/auth';
import s from '../../../styles/admin.module.css';

export default function EditorOverview({ me, counts }) {
  return (
    <AdminShell me={me} title="Overview">
      <div className={s.cards}>
        <div className={s.card}><small>My articles</small><b>{counts.mine}</b></div>
        <div className={s.card}><small>Drafts</small><b>{counts.drafts}</b></div>
        <div className={s.card}><small>Waiting for review</small><b>{counts.pending}</b></div>
      </div>
      <div className={s.panel}>
        <h2>Welcome, {me.name}</h2>
        <p className={s.muted} style={{ margin: 0 }}>Your account is ready. The article editor, where you write, upload images and submit articles for review, is coming in the next step.</p>
      </div>
    </AdminShell>
  );
}

// Editors only. The owner has their own dashboard.
export const getServerSideProps = withRole(['editor'], async (ctx, { supabase, profile }) => {
  const head = { count: 'exact', head: true };
  const mine = (st) => {
    let q = supabase.from('articles').select('id', head).eq('author_id', profile.id);
    return st ? q.eq('status', st) : q;
  };
  return { props: { counts: { mine: (await mine()).count || 0, drafts: (await mine('draft')).count || 0, pending: (await mine('pending')).count || 0 } } };
});

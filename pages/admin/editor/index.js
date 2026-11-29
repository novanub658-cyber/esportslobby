import Link from 'next/link';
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
        <p className={s.muted} style={{ marginTop: 0 }}>Write articles, save drafts and submit them for the owner to review. You cannot publish or delete published articles.</p>
        <Link className={s.btn} href="/admin/editor/write">Write New Article</Link>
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

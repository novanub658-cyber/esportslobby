import Link from 'next/link';
import AdminShell from '../../../components/admin/AdminShell';
import { withRole } from '../../../lib/auth';
import s from '../../../styles/admin.module.css';

export default function OwnerOverview({ me, counts }) {
  return (
    <AdminShell me={me} title="Overview">
      <div className={s.cards}>
        <div className={s.card}><small>Articles</small><b>{counts.articles}</b></div>
        <div className={s.card}><small>Published</small><b>{counts.published}</b></div>
        <div className={s.card}><small>Waiting for approval</small><b>{counts.pending}</b></div>
        <div className={s.card}><small>Editors</small><b>{counts.editors}</b></div>
        <div className={s.card}><small>Categories</small><b>{counts.categories}</b></div>
      </div>
      <div className={s.panel}>
        <h2>Welcome</h2>
        <p className={s.muted} style={{ marginTop: 0 }}>You are signed in as the owner. You can invite editors and manage game categories now. Article writing, approvals, media, analytics and logs arrive in the next steps.</p>
        <div className={s.row}>
          <Link className={s.btn} href="/admin/owner/admins">Manage Admins</Link>
          <Link className={s.ghost} href="/admin/owner/categories">Categories</Link>
        </div>
      </div>
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['owner'], async (ctx, { supabase }) => {
  const count = async (q) => (await q).count || 0;
  const head = { count: 'exact', head: true };
  const counts = {
    articles: await count(supabase.from('articles').select('id', head)),
    published: await count(supabase.from('articles').select('id', head).eq('status', 'published')),
    pending: await count(supabase.from('articles').select('id', head).eq('status', 'pending')),
    editors: await count(supabase.from('profiles').select('id', head).eq('role', 'editor')),
    categories: await count(supabase.from('categories').select('id', head)),
  };
  return { props: { counts } };
});

import Link from 'next/link';
import { useRouter } from 'next/router';
import { api } from '../../../lib/api';
import AdminShell from '../../../components/admin/AdminShell';
import { withRole } from '../../../lib/auth';
import s from '../../../styles/admin.module.css';

export default function OwnerOverview({ me, counts, notes }) {
  const router = useRouter();
  const readAll = async () => { try { await api('PATCH', '/api/admin/notifications'); await router.replace(router.asPath); } catch (e) {} };
  return (
    <AdminShell me={me} title="Overview">
      <div className={s.cards}>
        <div className={s.card}><small>Articles</small><b>{counts.articles}</b></div>
        <div className={s.card}><small>Published</small><b>{counts.published}</b></div>
        <div className={s.card}><small>Waiting for approval</small><b>{counts.pending}</b></div>
        <div className={s.card}><small>Editors</small><b>{counts.editors}</b></div>
        <div className={s.card}><small>Categories</small><b>{counts.categories}</b></div>
      </div>
      {notes.length > 0 && (
        <div className={s.panel}>
          <div className={s.row} style={{ justifyContent: 'space-between', marginBottom: 8 }}>
            <h2 style={{ margin: 0 }}>New submissions</h2>
            <button className={s.ghost} type="button" onClick={readAll}>Mark all as read</button>
          </div>
          {notes.map((n) => (
            <div key={n.id} className={s.notif}>
              <span>{n.message}</span>
              {n.article_id && <Link className={s.ghost} href={`/admin/owner/edit?id=${n.article_id}`}>Review</Link>}
            </div>
          ))}
        </div>
      )}
      <div className={s.panel}>
        <h2>Welcome</h2>
        <p className={s.muted} style={{ marginTop: 0 }}>You are signed in as the owner. You can write and publish articles, approve or reject what editors submit, manage categories, media and admins. Analytics, settings and activity logs arrive in the next step.</p>
        <div className={s.row}>
          <Link className={s.btn} href="/admin/owner/articles?view=pending">Pending Approvals</Link>
          <Link className={s.ghost} href="/admin/owner/admins">Manage Admins</Link>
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
  const { data: notes } = await supabase.from('notifications').select('id,message,article_id').is('read_at', null).order('created_at', { ascending: false }).limit(10);
  return { props: { counts, notes: notes || [] } };
});

import Link from 'next/link';
import AdminShell from '../../../components/admin/AdminShell';
import ArticleTable from '../../../components/admin/ArticleTable';
import { withRole } from '../../../lib/auth';
import s from '../../../styles/admin.module.css';

const TITLES = { all: 'All Articles', published: 'Published', drafts: 'Drafts', pending: 'Pending Approvals' };

export default function OwnerArticles({ me, rows, view }) {
  return (
    <AdminShell me={me} title={TITLES[view]}>
      <div className={s.tabs}>
        {Object.entries(TITLES).map(([k, l]) => (
          <Link key={k} href={`/admin/owner/articles?view=${k}`} className={k === view ? s.on : ''}>{l}</Link>
        ))}
        <Link className={s.btn} href="/admin/owner/edit" style={{ marginLeft: 'auto' }}>Write article</Link>
      </div>
      <ArticleTable rows={rows} owner editUrl="/admin/owner/edit" />
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['owner'], async (ctx, { supabase }) => {
  const view = Object.keys(TITLES).includes(ctx.query.view) ? ctx.query.view : 'all';
  let q = supabase.from('articles')
    .select('id,title,status,region,author_name,updated_at,category:categories(name,color)')
    .order('updated_at', { ascending: false });
  if (view === 'published') q = q.eq('status', 'published');
  if (view === 'drafts') q = q.in('status', ['draft', 'rejected', 'unpublished']);
  if (view === 'pending') q = q.eq('status', 'pending');
  const { data } = await q;
  return { props: { rows: data || [], view } };
});

import Link from 'next/link';
import AdminShell from '../../../components/admin/AdminShell';
import ArticleTable from '../../../components/admin/ArticleTable';
import { withRole } from '../../../lib/auth';
import s from '../../../styles/admin.module.css';

const TITLES = { all: 'My Articles', drafts: 'Drafts', submitted: 'Submitted Articles' };

export default function MyArticles({ me, rows, view }) {
  return (
    <AdminShell me={me} title={TITLES[view]}>
      <div className={s.tabs}>
        {Object.entries(TITLES).map(([k, l]) => (
          <Link key={k} href={`/admin/editor/articles?view=${k}`} className={k === view ? s.on : ''}>{l}</Link>
        ))}
        <Link className={s.btn} href="/admin/editor/write" style={{ marginLeft: 'auto' }}>Write New Article</Link>
      </div>
      <ArticleTable rows={rows} owner={false} editUrl="/admin/editor/write" />
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['editor'], async (ctx, { supabase, profile }) => {
  const view = ['all', 'drafts', 'submitted'].includes(ctx.query.view) ? ctx.query.view : 'all';
  let q = supabase.from('articles')
    .select('id,title,status,region,review_note,updated_at,category:categories(name,color)')
    .eq('author_id', profile.id).order('updated_at', { ascending: false });
  if (view === 'drafts') q = q.eq('status', 'draft');
  if (view === 'submitted') q = q.in('status', ['pending', 'rejected', 'published', 'unpublished']);
  const { data } = await q;
  return { props: { rows: data || [], view } };
});

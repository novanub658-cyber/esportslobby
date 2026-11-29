import AdminShell from '../../../components/admin/AdminShell';
import ArticleForm from '../../../components/admin/ArticleForm';
import { withRole } from '../../../lib/auth';
import { isUuid } from '../../../lib/articles';

export default function Write({ me, categories, initial }) {
  return (
    <AdminShell me={me} title={initial ? 'Edit article' : 'Write New Article'}>
      <ArticleForm me={me} categories={categories} initial={initial} isOwner={false}
        listUrl="/admin/editor/articles?view=all" editUrl="/admin/editor/write" />
    </AdminShell>
  );
}

// Editors only. They can open only their own articles, and only while those are still editable.
export const getServerSideProps = withRole(['editor'], async (ctx, { supabase, profile }) => {
  const { data: categories } = await supabase.from('categories').select('id,name').order('sort_order').order('name');
  let initial = null;
  const id = ctx.query.id;
  if (id) {
    if (!isUuid(id)) return { notFound: true };
    const { data: a } = await supabase.from('articles').select('*').eq('id', id).eq('author_id', profile.id).maybeSingle();
    if (!a) return { notFound: true };
    if (!['draft', 'pending', 'rejected'].includes(a.status)) {
      return { redirect: { destination: '/admin/editor/articles?view=submitted', permanent: false } };
    }
    const { data: imgs } = await supabase.from('article_images').select('url,caption').eq('article_id', id).order('sort_order');
    initial = { ...a, images: imgs || [] };
  }
  return { props: { categories: categories || [], initial } };
});

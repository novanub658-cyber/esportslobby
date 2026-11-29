import AdminShell from '../../../components/admin/AdminShell';
import ArticleForm from '../../../components/admin/ArticleForm';
import { withRole } from '../../../lib/auth';
import { isUuid } from '../../../lib/articles';

export default function OwnerEdit({ me, categories, initial }) {
  return (
    <AdminShell me={me} title={initial ? 'Edit article' : 'Write article'}>
      <ArticleForm me={me} categories={categories} initial={initial} isOwner
        listUrl="/admin/owner/articles?view=all" editUrl="/admin/owner/edit" />
    </AdminShell>
  );
}

export const getServerSideProps = withRole(['owner'], async (ctx, { supabase }) => {
  const { data: categories } = await supabase.from('categories').select('id,name').order('sort_order').order('name');
  let initial = null;
  const id = ctx.query.id;
  if (id) {
    if (!isUuid(id)) return { notFound: true };
    const { data: a } = await supabase.from('articles').select('*').eq('id', id).maybeSingle();
    if (!a) return { notFound: true };
    const { data: imgs } = await supabase.from('article_images').select('url,caption').eq('article_id', id).order('sort_order');
    initial = { ...a, images: imgs || [] };
  }
  return { props: { categories: categories || [], initial } };
});

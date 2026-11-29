import { createClient } from '@supabase/supabase-js';

// Reads what visitors are allowed to see (published articles, categories). Uses the public key,
// so the database rules decide: nothing unpublished can ever be returned here.
let sb;
const client = () =>
  sb || (sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  }));

export async function getCategories() {
  try {
    const { data } = await client().from('categories').select('id,name,slug,color,image_url,sort_order').order('sort_order').order('name');
    return data || [];
  } catch (e) { return []; }
}

const COLS = 'id,slug,title,subtitle,body,region,author_name,featured_image,featured_caption,tags,seo_title,seo_description,published_at,category:categories(slug,name)';

// Turns a database row into the shape the website components use.
export function shape(a) {
  const tags = a.tags || [];
  return {
    id: a.id,
    slug: a.slug,
    game: a.category ? a.category.slug : '',
    region: a.region,
    type: tags[0] || 'News',
    title: a.title,
    subtitle: a.subtitle || null,
    publishedAt: a.published_at,
    author: a.author_name,
    image: a.featured_image || null,
    imageCaption: a.featured_caption || null,
    tags,
    body: (a.body || '').split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean),
    seoTitle: a.seo_title || null,
    seoDescription: a.seo_description || null,
  };
}

export async function getPublished(limit = 100) {
  try {
    const { data } = await client().from('articles').select(COLS).eq('status', 'published').order('published_at', { ascending: false }).limit(limit);
    return (data || []).map(shape);
  } catch (e) { return []; }
}

export async function getArticleBySlug(slug) {
  try {
    const { data } = await client().from('articles').select(COLS).eq('slug', slug).eq('status', 'published').maybeSingle();
    if (!data) return null;
    const { data: imgs } = await client().from('article_images').select('url,caption').eq('article_id', data.id).order('sort_order');
    return { ...shape(data), images: imgs || [] };
  } catch (e) { return null; }
}

export async function getTrending(fallback) {
  try {
    const { data } = await client().from('settings').select('value').eq('key', 'public').maybeSingle();
    const t = data && data.value && data.value.trending_topics;
    return Array.isArray(t) ? t : fallback;
  } catch (e) { return fallback; }
}

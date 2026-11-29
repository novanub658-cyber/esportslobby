// Shared by the dashboard pages and the article API.
export const STATUS_LABEL = {
  draft: 'Draft',
  pending: 'Pending review',
  rejected: 'Rejected',
  published: 'Published',
  unpublished: 'Unpublished',
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v) => UUID.test(String(v));

export const slugify = (t) =>
  String(t).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'article';
export const newSlug = (title) => `${slugify(title)}-${Math.random().toString(36).slice(2, 8)}`;

// Only pictures uploaded to our own storage are accepted.
const imgPrefix = () => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/`;
const okImg = (u) => !u || String(u).startsWith(imgPrefix());

// Checks and trims everything that comes from the form. Returns { value, images } or { error }.
export function cleanArticle(b) {
  const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
  const title = str(b.title, 150);
  if (!title) return { error: 'Enter a headline.' };
  if (b.region !== 'india' && b.region !== 'global') return { error: 'Choose a region: India or Global.' };
  if (!isUuid(b.category_id)) return { error: 'Choose a game category.' };
  const author_name = str(b.author_name, 80);
  if (!author_name) return { error: 'Enter the author name.' };
  const featured_image = str(b.featured_image, 500) || null;
  if (!okImg(featured_image)) return { error: 'The featured image must be uploaded here.' };
  const images = (Array.isArray(b.images) ? b.images : [])
    .slice(0, 10)
    .map((i) => ({ url: str(i && i.url, 500), caption: str(i && i.caption, 200) || null }))
    .filter((i) => i.url);
  if (images.some((i) => !okImg(i.url))) return { error: 'Extra images must be uploaded here.' };
  const tags = (Array.isArray(b.tags) ? b.tags : String(b.tags || '').split(','))
    .map((t) => String(t).trim().slice(0, 30)).filter(Boolean).slice(0, 10);
  return {
    value: {
      title,
      subtitle: str(b.subtitle, 200) || null,
      body: String(b.body == null ? '' : b.body).slice(0, 60000),
      region: b.region,
      category_id: b.category_id,
      author_name,
      featured_image,
      featured_caption: str(b.featured_caption, 200) || null,
      seo_title: str(b.seo_title, 70) || null,
      seo_description: str(b.seo_description, 160) || null,
      seo_keywords: str(b.seo_keywords, 200) || null,
      tags,
    },
    images,
  };
}

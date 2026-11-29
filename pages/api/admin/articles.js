import { requireApiRole } from '../../../lib/auth';
import { cleanArticle, isUuid, newSlug } from '../../../lib/articles';

const OWNER_ACTIONS = ['publish', 'unpublish', 'reject'];

// Refresh the public pages straight away (best effort; they also refresh by themselves every minute).
async function refreshSite(res, slug) {
  try { await res.revalidate('/'); if (slug) await res.revalidate('/post/' + slug); } catch (e) {}
}

function statusPatch(action, note, ownerId, publishedAt) {
  if (action === 'publish') return { status: 'published', published_at: publishedAt || new Date().toISOString(), reviewed_by: ownerId, review_note: null };
  if (action === 'unpublish') return { status: 'unpublished' };
  return { status: 'rejected', review_note: String(note || '').trim().slice(0, 500), reviewed_by: ownerId };
}

// Creates, edits, submits, publishes, rejects and deletes articles.
// Every request is checked here AND by the database rules, which act as a second lock.
export default async function handler(req, res) {
  const s = await requireApiRole(req, res, ['owner', 'editor']);
  if (!s) return;
  const { supabase, profile } = s;
  const owner = profile.role === 'owner';
  const b = req.body || {};
  const action = b.action || 'save';

  try {
    if (req.method === 'DELETE') {
      if (!owner) return res.status(403).json({ error: 'Only the owner can delete articles.' });
      if (!isUuid(b.id)) return res.status(400).json({ error: 'Unknown article.' });
      const { data: gone } = await supabase.from('articles').select('slug').eq('id', b.id).maybeSingle();
      const { error } = await supabase.from('articles').delete().eq('id', b.id);
      if (error) throw error;
      await refreshSite(res, gone && gone.slug);
      return res.status(200).json({ ok: true });
    }
    if (req.method !== 'POST' && req.method !== 'PATCH') return res.status(405).json({ error: 'Method not allowed.' });

    if (OWNER_ACTIONS.includes(action) && !owner) return res.status(403).json({ error: 'Only the owner can do this.' });
    if (action === 'submit' && owner) return res.status(400).json({ error: 'The owner publishes directly. Use Publish.' });
    if (action === 'reject' && !String(b.note || '').trim()) return res.status(400).json({ error: 'Write a short note explaining the rejection.' });

    let existing = null;
    if (b.id) {
      if (!isUuid(b.id)) return res.status(400).json({ error: 'Unknown article.' });
      const { data } = await supabase.from('articles').select('id,status,published_at,slug').eq('id', b.id).maybeSingle();
      if (!data) return res.status(404).json({ error: 'Article not found.' });
      existing = data;
    }

    // Quick owner buttons on the list pages: only the status changes.
    if (b.quick) {
      if (!owner || !existing || !OWNER_ACTIONS.includes(action)) return res.status(400).json({ error: 'Not allowed.' });
      const { error } = await supabase.from('articles').update(statusPatch(action, b.note, profile.id, existing.published_at)).eq('id', existing.id);
      if (error) throw error;
      await refreshSite(res, existing.slug);
      return res.status(200).json({ id: existing.id });
    }

    const { value, images, error: bad } = cleanArticle(b);
    if (bad) return res.status(400).json({ error: bad });
    if (action === 'submit' && !value.body.trim()) return res.status(400).json({ error: 'Write the article text before submitting.' });

    let patch;
    if (owner) {
      patch = OWNER_ACTIONS.includes(action) ? statusPatch(action, b.note, profile.id, existing && existing.published_at) : existing ? {} : { status: 'draft' };
    } else {
      if (existing && !['draft', 'pending', 'rejected'].includes(existing.status)) {
        return res.status(403).json({ error: 'This article can no longer be edited by you.' });
      }
      patch = { status: action === 'submit' ? 'pending' : 'draft' };
    }

    let saved;
    if (!existing) {
      const r = await supabase.from('articles')
        .insert({ ...value, ...patch, slug: newSlug(value.title), author_id: profile.id })
        .select('id,status,slug').single();
      if (r.error) throw r.error;
      saved = r.data;
    } else {
      const r = await supabase.from('articles').update({ ...value, ...patch }).eq('id', existing.id).select('id,status,slug').single();
      if (r.error) throw r.error;
      saved = r.data;
    }

    const del = await supabase.from('article_images').delete().eq('article_id', saved.id);
    if (del.error) throw del.error;
    if (images.length) {
      const ins = await supabase.from('article_images').insert(images.map((i, n) => ({ article_id: saved.id, url: i.url, caption: i.caption, sort_order: n })));
      if (ins.error) throw ins.error;
    }
    if (saved.status === 'published' || (existing && existing.status === 'published')) await refreshSite(res, saved.slug);
    return res.status(200).json({ id: saved.id, status: saved.status });
  } catch (e) {
    if (e && e.code === '42501') return res.status(403).json({ error: 'You do not have permission to do this.' });
    return res.status(400).json({ error: (e && e.message) || 'Something went wrong. Please try again.' });
  }
}

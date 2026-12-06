import { requireApiRole } from '../../../lib/auth';
import { NEWS_QUERIES } from '../../../lib/newsSources';
import { newSlug } from '../../../lib/articles';

const API = 'https://newsdata.io/api/1/news';

async function searchOne(game, key) {
  const q = NEWS_QUERIES[game];
  if (!q) return [];
  const qs = new URLSearchParams({ apikey: key, q, language: 'en' });
  const r = await fetch(API + '?' + qs);
  const j = await r.json().catch(() => null);
  if (!r.ok || !j || j.status !== 'success') {
    throw new Error((j && j.results && j.results.message) || `News search for ${game} failed (HTTP ${r.status}).`);
  }
  return (j.results || []).map((a) => ({
    game,
    title: String(a.title || '').trim(),
    snippet: String(a.description || '').trim(),
    url: a.link,
    source_name: a.source_name || a.source_id || 'Unknown source',
    published_at: a.pubDate || null,
  })).filter((a) => a.title && a.url);
}

export default async function handler(req, res) {
  const s = await requireApiRole(req, res, ['owner', 'editor']);
  if (!s) return;
  const { supabase, profile } = s;
  const key = process.env.NEWSDATA_API_KEY;
  if (!key) return res.status(400).json({ error: 'News search is not set up yet. Add NEWSDATA_API_KEY in Vercel first.' });

  try {
    if (req.method === 'GET') {
      const games = String(req.query.games || '').split(',').map((g) => g.trim()).filter((g) => NEWS_QUERIES[g]);
      if (!games.length) return res.status(400).json({ error: 'Choose at least one game to search.' });
      const lists = await Promise.all(games.map((g) => searchOne(g, key)));
      const seen = new Set();
      const results = lists.flat().filter((a) => (seen.has(a.url) ? false : (seen.add(a.url), true))).slice(0, 60);
      // Already-imported ones are marked, not hidden, so it's obvious which are new.
      const urls = results.map((a) => a.url);
      const { data: existing } = urls.length
        ? await supabase.from('articles').select('source_url').in('source_url', urls)
        : { data: [] };
      const already = new Set((existing || []).map((a) => a.source_url));
      return res.status(200).json({ results: results.map((a) => ({ ...a, imported: already.has(a.url) })) });
    }

    if (req.method === 'POST') {
      const b = req.body || {};
      const game = NEWS_QUERIES[b.game] ? b.game : null;
      const title = String(b.title || '').trim().slice(0, 150);
      const url = String(b.url || '').trim();
      if (!game || !title || !url) return res.status(400).json({ error: 'Missing or unknown article.' });

      const { data: dup } = await supabase.from('articles').select('id').eq('source_url', url).maybeSingle();
      if (dup) return res.status(400).json({ error: 'This story has already been imported as a draft.' });

      const { data: cat } = await supabase.from('categories').select('id').eq('slug', game).maybeSingle();
      if (!cat) return res.status(400).json({ error: 'That game has no matching category yet. Ask the owner to add one.' });

      const snippet = String(b.snippet || '').trim();
      const sourceName = String(b.source_name || 'the source').trim().slice(0, 120);
      const body = [
        `Imported from ${sourceName}: ${snippet || '(no summary was provided)'}`,
        'This is only a starting point. Rewrite it in your own words, check the facts, and add a real image before publishing — do not publish this text as it stands.',
      ].join('\n\n');

      const { data: saved, error } = await supabase.from('articles').insert({
        title, slug: newSlug(title), body, region: 'global', category_id: cat.id, status: 'draft',
        author_name: profile.email, source_name: sourceName, source_url: url,
      }).select('id').single();
      if (error) throw error;
      return res.status(200).json({ id: saved.id });
    }

    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (e) {
    return res.status(400).json({ error: (e && e.message) || 'Something went wrong. Please try again.' });
  }
}

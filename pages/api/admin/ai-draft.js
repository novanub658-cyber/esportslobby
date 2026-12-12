import { requireApiRole } from '../../../lib/auth';

// Groq's free tier: OpenAI-compatible, no cost, fine for commercial use. If "llama-3.3-70b-versatile"
// ever stops working, check console.groq.com for the current free model name and update GROQ_MODEL.
const MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

const SYSTEM = `You are the editorial desk for esports lobby.gg, an Indian esports news site covering BGMI, PUBG, GTA 6, Valorant, Free Fire and Clash of Clans.

You are given a rough draft (often a short imported snippet with a source named). Rewrite it into a clean, original, publish-ready article in your own words. Rules:
- Never copy the source's wording. Rewrite fully in plain, clear English, short sentences, a confident but friendly tone for Indian gamers.
- Only use facts present in the draft you were given. Never invent scores, quotes, dates or numbers that are not there. If the draft is thin, write a shorter but still accurate piece rather than padding it with invented detail.
- Body: 2 to 4 short paragraphs, separated by a blank line. No markdown, no headings, no bullet points.
- Headline: under 90 characters, no clickbait, no ALL CAPS.
- Subtitle: one sentence, under 160 characters, can be empty string if not useful.
- seo_title: under 70 characters.
- seo_description: under 160 characters, plain sentence.
- seo_keywords: 4 to 8 comma-separated short terms, lowercase.

Reply with ONLY a JSON object, nothing else, no markdown fences:
{"headline":"...","subtitle":"...","body":"...","seo_title":"...","seo_description":"...","seo_keywords":"..."}`;

export default async function handler(req, res) {
  const s = await requireApiRole(req, res, ['owner', 'editor']);
  if (!s) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

  const key = process.env.GROQ_API_KEY;
  if (!key) return res.status(400).json({ error: 'AI autofill is not set up yet. Add GROQ_API_KEY in Vercel first.' });

  const title = String((req.body && req.body.title) || '').trim().slice(0, 300);
  const body = String((req.body && req.body.body) || '').trim().slice(0, 4000);
  const game = String((req.body && req.body.game) || '').trim().slice(0, 60);
  if (!title && !body) return res.status(400).json({ error: 'Write or import something first — a headline or some text for the AI to work from.' });

  const user = [
    game ? `Game category: ${game}` : null,
    `Current headline: ${title || '(none yet)'}`,
    `Current draft text:\n${body || '(none yet — write a short, honest piece just from the headline, or say there is not enough information if the headline alone is not enough)'}`,
  ].filter(Boolean).join('\n\n');

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1200,
        temperature: 0.4,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: user },
        ],
      }),
    });
    const j = await r.json();
    if (!r.ok) throw new Error((j && j.error && j.error.message) || `AI service returned HTTP ${r.status}.`);
    const text = ((j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '').trim();
    const clean = text.replace(/^```json\s*|```$/g, '').trim();
    let draft;
    try { draft = JSON.parse(clean); } catch (e) { throw new Error('The AI reply was not in the expected format. Please try again.'); }

    return res.status(200).json({
      headline: String(draft.headline || '').slice(0, 150),
      subtitle: String(draft.subtitle || '').slice(0, 200),
      body: String(draft.body || '').slice(0, 6000),
      seo_title: String(draft.seo_title || '').slice(0, 70),
      seo_description: String(draft.seo_description || '').slice(0, 160),
      seo_keywords: String(draft.seo_keywords || '').slice(0, 200),
    });
  } catch (e) {
    return res.status(400).json({ error: (e && e.message) || 'Something went wrong talking to the AI service.' });
  }
}

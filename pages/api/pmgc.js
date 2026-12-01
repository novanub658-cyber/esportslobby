import * as cheerio from 'cheerio';
import { adminClient } from '../../lib/supabase/admin';

// PMGC live standings. Checks our own owner-approved data first (set from the admin dashboard,
// under PMGC Updates). Falls back to reading Liquipedia's public page only when there is none.
const PAGE = process.env.PMGC_PAGE || 'PUBG_Mobile_Global_Championship/2026';
const API = 'https://liquipedia.net/pubgmobile/api.php';
const UA = process.env.LIQUIPEDIA_UA || 'esportslobby.gg/1.0 (set LIQUIPEDIA_UA with your contact email)';
let cache = null;

const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();

function parseLiquipedia(html) {
  const $ = cheerio.load(html);
  const stages = [];
  $('table').each((_, table) => {
    const head = clean($(table).find('th').first().text());
    if (!/Standings/i.test(head)) return;
    const name = head.replace(/\s*[-–—]?\s*Standings(\s+Overview)?.*$/i, '').trim() || 'Standings';
    const rows = [];
    $(table).find('tr').each((__, tr) => {
      const cells = $(tr).children('td,th');
      if (cells.length < 4) return;
      const rankText = clean($(cells[0]).text());
      if (!/^\d+$/.test(rankText)) return;
      const cell = $(cells[1]);
      let team = (cell.find('a[title]').first().attr('title') || '').replace(/\s*\(page does not exist\)/i, '');
      if (!team) team = clean(cell.find('.team-template-text').first().text()) || clean(cell.text());
      if (!team) return;
      const nums = [];
      cells.slice(2).each((___, c) => {
        const t = clean($(c).text());
        if (/^(-|\d+)$/.test(t)) nums.push(t === '-' ? 0 : parseInt(t, 10));
      });
      if (nums.length < 4) return;
      const n = nums.length;
      rows.push({ rank: parseInt(rankText, 10), team, mp: nums[0], wins: n >= 5 ? nums[1] : null, pp: nums[n - 3], ep: nums[n - 2], total: nums[n - 1] });
    });
    if (rows.length >= 3 && rows.some((r) => r.total > 0)) stages.push({ name, rows, matches: Math.max(...rows.map((r) => r.mp)) });
  });
  return stages;
}

async function fromLiquipedia(debug) {
  const qs = new URLSearchParams({ action: 'parse', page: PAGE, prop: 'text', format: 'json', redirects: '1', disablelimitreport: '1', disableeditsection: '1' });
  const r = await fetch(API + '?' + qs, { headers: { 'User-Agent': UA, 'Accept-Encoding': 'gzip' } });
  if (!r.ok) throw new Error('Liquipedia returned HTTP ' + r.status);
  const j = await r.json();
  if (j.error) throw new Error('Liquipedia API error: ' + (j.error.info || j.error.code));
  const html = j.parse && j.parse.text && j.parse.text['*'];
  if (!html) throw new Error('The page had no content (wrong page name, or it does not exist).');
  const stages = parseLiquipedia(html);
  if (!stages.length) {
    return { available: false, updated: Date.now(), ...(debug ? { reason: 'Liquipedia page loaded, but no standings table was found yet.', page: PAGE } : {}) };
  }
  return { available: true, updated: Date.now(), current: stages[stages.length - 1].name, stages, source: { name: 'Liquipedia', url: 'https://liquipedia.net/pubgmobile/' + PAGE } };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  const debug = req.query.debug === '1';
  try {
    if (cache && Date.now() - cache.t < 30000) return res.status(200).json(cache.data);

    // 1. Our own, owner-approved standings.
    const { data: row } = await adminClient().from('settings').select('value').eq('key', 'pmgc').maybeSingle();
    const manual = row && row.value;
    if (manual && Array.isArray(manual.stages) && manual.stages.length) {
      const data = { available: true, updated: manual.updated || Date.now(), current: manual.current || manual.stages[manual.stages.length - 1].name, stages: manual.stages, source: { name: 'esports lobby.gg', url: null } };
      cache = { t: Date.now(), data };
      return res.status(200).json(data);
    }

    // 2. Fall back to Liquipedia.
    const data = await fromLiquipedia(debug);
    cache = { t: Date.now(), data };
    res.status(200).json(data);
  } catch (e) {
    res.status(200).json({ available: false, updated: Date.now(), ...(debug ? { reason: e.message, page: PAGE } : {}) });
  }
}

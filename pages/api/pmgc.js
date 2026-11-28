import * as cheerio from 'cheerio';

// PMGC live standings, read from Liquipedia's public MediaWiki API.
// Liquipedia asks API users to send a descriptive User-Agent with contact details,
// to keep requests low (parse calls: 1 per 30 seconds) and to credit them (CC BY-SA).
const PAGE = process.env.PMGC_PAGE || 'PUBG_Mobile_Global_Championship/2026';
const API = 'https://liquipedia.net/pubgmobile/api.php';
const UA = process.env.LIQUIPEDIA_UA || 'esportslobby.gg/1.0 (set LIQUIPEDIA_UA with your contact email)';
let cache = null;

const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();

function parse(html) {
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
      // Numbers after the team cell: MP, [wins], PP, EP, Total. "-" means 0.
      const nums = [];
      cells.slice(2).each((___, c) => {
        const t = clean($(c).text());
        if (/^(-|\d+)$/.test(t)) nums.push(t === '-' ? 0 : parseInt(t, 10));
      });
      if (nums.length < 4) return;
      const n = nums.length;
      rows.push({
        rank: parseInt(rankText, 10),
        team,
        mp: nums[0],
        wins: n >= 5 ? nums[1] : null,
        pp: nums[n - 3],
        ep: nums[n - 2],
        total: nums[n - 1],
      });
    });
    if (rows.length >= 3 && rows.some((r) => r.total > 0)) {
      stages.push({ name, rows, matches: Math.max(...rows.map((r) => r.mp)) });
    }
  });
  return stages;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=600');
  try {
    if (cache && Date.now() - cache.t < 60000) return res.status(200).json(cache.data);
    const qs = new URLSearchParams({ action: 'parse', page: PAGE, prop: 'text', format: 'json', redirects: '1', disablelimitreport: '1', disableeditsection: '1' });
    const r = await fetch(API + '?' + qs, { headers: { 'User-Agent': UA, 'Accept-Encoding': 'gzip' } });
    if (!r.ok) throw new Error('source ' + r.status);
    const j = await r.json();
    const html = j.parse && j.parse.text && j.parse.text['*'];
    if (!html) throw new Error('no page');
    const stages = parse(html);
    const data = stages.length
      ? { available: true, updated: Date.now(), current: stages[stages.length - 1].name, stages, source: { name: 'Liquipedia', url: 'https://liquipedia.net/pubgmobile/' + PAGE } }
      : { available: false, updated: Date.now() };
    cache = { t: Date.now(), data };
    res.status(200).json(data);
  } catch (e) {
    res.status(200).json({ available: false, updated: Date.now() });
  }
}

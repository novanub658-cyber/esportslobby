import * as cheerio from 'cheerio';
import { adminClient } from '../../lib/supabase/admin';

// PMGC live standings. Checks our own owner-approved data first (set from the admin dashboard,
// under PMGC Updates). Falls back to reading Liquipedia's public page only when there is none.
const PAGE = process.env.PMGC_PAGE || 'PUBG_Mobile_Global_Championship/2026';
const API = 'https://liquipedia.net/pubgmobile/api.php';
const UA = process.env.LIQUIPEDIA_UA || 'esportslobby.gg/1.0 (set LIQUIPEDIA_UA with your contact email)';
let cache = null;

const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();

// Liquipedia has changed which order these columns appear in between tournament years, so columns
// are matched by their header text (e.g. "Elim." or "Eliminations") rather than by position.
const HEADER_MATCH = {
  rank: /^#$|rank/i,
  team: /team|participant/i,
  mp: /match/i,
  wins: /wwcd|win/i,
  pp: /place/i,
  ep: /elim/i,
  total: /total|pts|points/i,
};

function parseLiquipedia(html) {
  const $ = cheerio.load(html);
  const stages = [];
  let heading = '';
  // Headings and tables are walked in the order they appear on the page, so each table is
  // paired with the section title that introduces it (e.g. "The Gauntlet").
  $('h2, h3, .mw-headline, table').each((_, el) => {
    const $el = $(el);
    if (el.tagName === 'table') {
      const stage = parseTable($, $el, heading);
      if (stage) stages.push(stage);
    } else {
      const t = clean($el.text());
      if (t) heading = t;
    }
  });
  return stages;
}

function parseTable($, $table, heading) {
  // Find whichever row looks like the column headers (works whether it's the first row or not).
  const rows = $table.find('tr').toArray();
  let colOf = null;
  let headerRowIndex = -1;
  for (let i = 0; i < rows.length; i++) {
    const cells = $(rows[i]).children('td,th').toArray().map((c) => clean($(c).text()));
    const map = {};
    let hits = 0;
    cells.forEach((text, idx) => {
      for (const key of Object.keys(HEADER_MATCH)) {
        if (HEADER_MATCH[key].test(text) && map[key] === undefined) { map[key] = idx; hits++; break; }
      }
    });
    if (hits >= 3 && map.team !== undefined && (map.total !== undefined || (map.pp !== undefined && map.ep !== undefined))) {
      colOf = map; headerRowIndex = i; break;
    }
  }
  if (!colOf) return null;

  const rowsOut = [];
  for (let i = headerRowIndex + 1; i < rows.length; i++) {
    const cells = $(rows[i]).children('td,th').toArray();
    if (!cells.length) continue;
    const cellText = (idx) => (idx == null || !cells[idx] ? '' : clean($(cells[idx]).text()));
    const cellNum = (idx) => {
      const t = cellText(idx);
      if (t === '-' || t === '') return 0;
      const n = parseInt(t.replace(/[^\d-]/g, ''), 10);
      return Number.isFinite(n) ? n : null;
    };
    const teamCell = cells[colOf.team] ? $(cells[colOf.team]) : null;
    if (!teamCell) continue;
    let team = (teamCell.find('a[title]').first().attr('title') || '').replace(/\s*\(page does not exist\)/i, '');
    if (!team) team = clean(teamCell.find('.team-template-text').first().text()) || clean(teamCell.text());
    if (!team || /^(team|participant)s?$/i.test(team)) continue;

    const mp = cellNum(colOf.mp);
    const wins = colOf.wins !== undefined ? cellNum(colOf.wins) : null;
    let pp = cellNum(colOf.pp);
    let ep = cellNum(colOf.ep);
    let total = cellNum(colOf.total);
    if (total == null && pp != null && ep != null) total = pp + ep;
    if (pp == null && ep == null && total != null) { pp = total; ep = 0; }
    if (total == null || pp == null || ep == null) continue;

    const rankText = cellText(colOf.rank);
    const rank = /^\d+$/.test(rankText) ? parseInt(rankText, 10) : rowsOut.length + 1;
    rowsOut.push({ rank, team, mp: mp == null ? 0 : mp, wins, pp, ep, total });
  }
  if (rowsOut.length < 3 || !rowsOut.some((r) => r.total > 0)) return null;
  rowsOut.sort((a, b) => a.rank - b.rank);
  return { name: heading || 'Standings', rows: rowsOut, matches: Math.max(...rowsOut.map((r) => r.mp)) };
}

async function fromLiquipedia(debug) {
  const qs = new URLSearchParams({ action: 'parse', page: PAGE, prop: 'text', format: 'json', redirects: '1', disablelimitreport: '1', disableeditsection: '1' });
  const r = await fetch(API + '?' + qs, { headers: { 'User-Agent': UA, 'Accept-Encoding': 'gzip' } });
  if (!r.ok) throw new Error('Liquipedia returned HTTP ' + r.status);
  const j = await r.json();
  if (j.error) throw new Error('Liquipedia API error: ' + (j.error.info || j.error.code));
  const html = j.parse && j.parse.text && j.parse.text['*'];
  if (!html) throw new Error('The page had no content (wrong page name, or it does not exist).');
  // De-duplicate by stage name, keeping the table with the most teams (the fuller / main table).
  const byName = {};
  for (const st of parseLiquipedia(html)) {
    if (!byName[st.name] || st.rows.length > byName[st.name].rows.length) byName[st.name] = st;
  }
  const stages = Object.values(byName);
  if (!stages.length) {
    return { available: false, updated: Date.now(), ...(debug ? { reason: 'Liquipedia page loaded, but no standings table could be read from it.', page: PAGE } : {}) };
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

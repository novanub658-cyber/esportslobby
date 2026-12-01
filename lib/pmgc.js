// Shared by the PMGC dashboard pages, the API and the public pill.
export const STAGE_NAMES = ['The Gauntlet', 'Group Stage', 'Last Chance', 'Grand Finals'];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v) => UUID.test(String(v));

const num = (v) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 ? n : null;
};

// Checks and tidies a submitted stage. Total is always placement + eliminations, like Liquipedia.
export function cleanStage(b) {
  const stageName = String(b.stageName || '').trim().slice(0, 60);
  if (!stageName) return { error: 'Choose or type a stage name.' };
  const matches = num(b.matches);
  if (matches == null) return { error: 'Enter how many matches have been played, as a number.' };
  const input = Array.isArray(b.rows) ? b.rows : [];
  if (!input.length) return { error: 'Add at least one team.' };
  if (input.length > 40) return { error: 'That is too many teams for one stage.' };
  const rows = [];
  for (const r of input) {
    const team = String((r && r.team) || '').trim().slice(0, 60);
    if (!team) continue;
    const mp = num(r.mp), pp = num(r.pp), ep = num(r.ep);
    if (mp == null || pp == null || ep == null) return { error: `Enter matches, placement points and eliminations for ${team || 'every team'} as numbers.` };
    rows.push({ team, mp, pp, ep, total: pp + ep });
  }
  if (!rows.length) return { error: 'Add at least one team with a name.' };
  rows.sort((a, b2) => b2.total - a.total);
  rows.forEach((r, i) => { r.rank = i + 1; });
  return { value: { stageName, matches, rows } };
}

// Merges one approved/published stage into the full set the public pill reads.
export function mergeStage(existingStages, stage) {
  const stages = (existingStages || []).filter((s) => s.name !== stage.stageName);
  stages.push({ name: stage.stageName, matches: stage.matches, rows: stage.rows });
  const order = STAGE_NAMES;
  stages.sort((a, b) => {
    const ia = order.indexOf(a.name), ib = order.indexOf(b.name);
    if (ia === -1 && ib === -1) return 0;
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
  return stages;
}

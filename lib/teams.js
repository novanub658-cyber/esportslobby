import { newSlug } from './articles';

export const ROLES = ['IGL', 'Assaulter', 'Support', 'Sniper', 'Fragger', 'Substitute', 'Coach'];
export { newSlug as newTeamSlug };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v) => UUID.test(String(v));

const imgPrefix = () => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/`;
const okImg = (u) => !u || String(u).startsWith(imgPrefix());
const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);

export function cleanTeam(b) {
  const name = str(b.name, 60);
  if (!name) return { error: 'Enter the team name.' };
  const logo_url = str(b.logo_url, 500) || null;
  if (!okImg(logo_url)) return { error: 'The team logo must be uploaded here.' };
  const players = (Array.isArray(b.players) ? b.players : []).slice(0, 8).map((p) => ({
    name: str(p && p.name, 60),
    ign: str(p && p.ign, 40) || null,
    role: ROLES.includes(p && p.role) ? p.role : null,
    photo_url: str(p && p.photo_url, 500) || null,
  })).filter((p) => p.name);
  if (players.some((p) => !okImg(p.photo_url))) return { error: 'Player photos must be uploaded here.' };
  return {
    value: {
      name, logo_url,
      region: str(b.region, 40) || null,
      journey: str(b.journey, 2000) || null,
    },
    players,
  };
}

export function cleanMvp(b, stageNames) {
  const scope = b.scope === 'Overall' || stageNames.includes(b.scope) ? b.scope : null;
  if (!scope) return { error: 'Choose Overall or a stage for this MVP.' };
  const player_name = str(b.player_name, 60);
  if (!player_name) return { error: 'Enter the player name.' };
  const image_url = str(b.image_url, 500) || null;
  if (!okImg(image_url)) return { error: 'The photo must be uploaded here.' };
  return { value: { scope, player_name, team_name: str(b.team_name, 60) || null, note: str(b.note, 300) || null, image_url } };
}

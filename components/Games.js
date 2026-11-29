import { createContext, useContext } from 'react';
import { GAMES as DEFAULT } from '../data/content';

// The list of games now comes from the database (Categories in the dashboard).
const Ctx = createContext(DEFAULT);
export const GamesProvider = Ctx.Provider;
export const useGames = () => useContext(Ctx);

export function mergeGames(categories) {
  if (!categories || !categories.length) return DEFAULT;
  const out = {};
  categories.forEach((c) => {
    const d = DEFAULT[c.slug];
    out[c.slug] = { name: c.name, color: c.color, img: c.image_url || (d && d.img) || null };
  });
  // Older games stay known (for the schedule and creators pages) but are hidden from the games grid.
  Object.keys(DEFAULT).forEach((k) => { if (!out[k]) out[k] = { ...DEFAULT[k], hidden: true }; });
  return out;
}

export const visibleKeys = (games) => Object.keys(games).filter((k) => !games[k].hidden);

// All the content of the site lives here. Edit this file to change games, schedule and
// (if you ever want a hand-written one) social links. News articles are written and published
// from the dashboard at /admin, not here — see data/channels.json for the BGMI streamer list.

export const SOCIALS = {
  instagram: 'https://www.instagram.com/esportslobby.gg',
  youtube: 'https://youtube.com/@esportslobbygg',
  x: 'https://x.com/esportslobbygg',
};

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || null;

export const GAMES = {
  bgmi: { name: 'BGMI', color: '#f59e0b', img: '/bgmi.jpg' },
  pubg: { name: 'PUBG', color: '#d97706', img: '/pubg.jpg' },
  gta6: { name: 'GTA 6', color: '#e11d74', img: '/gta6.jpg' },
  valo: { name: 'Valorant', color: '#ef4444', img: '/valo.jpg' },
  ff: { name: 'Free Fire', color: '#f97316', img: '/ff.jpg' },
  coc: { name: 'Clash of Clans', color: '#16a34a', img: '/coc.jpg' },
};

export const TOPICS = ['PMGC 2026', 'CEGC 2026'];

// Only real, confirmed fixtures go here. An empty list (besides PMGC) is more trustworthy to a
// reader or a sponsor than an invented one — the Schedule page shows a plain message when it's empty.
export const SCHEDULE = [
  { game: 'pubg', event: 'PMGC 2026 · The Gauntlet, Istanbul', date: 'Nov 26–27', time: 'Final', pmgc: true },
  { game: 'pubg', event: 'PMGC 2026 · Grand Finals, Istanbul', date: 'Dec 11–13', time: 'Times TBA', pmgc: true },
];

// Add real creators/casters/analysts here as you bring them on. Each needs: ini (2-letter
// badge), name, role, game (a key from GAMES above), and optionally a photo path in /public.
export const CREATORS = [];

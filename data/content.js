// All the content of the site lives here. Edit this file to change games, news, schedule and creators.

export const SOCIALS = {
  instagram: 'https://www.instagram.com/esportslobby.gg',
  youtube: 'https://youtube.com/@esportslobbygg',
  x: 'https://x.com/esportslobbygg',
};

export const GAMES = {
  bgmi: { name: 'BGMI', color: '#f59e0b', img: '/bgmi.jpg' },
  pubg: { name: 'PUBG', color: '#d97706', img: '/pubg.jpg' },
  gta6: { name: 'GTA 6', color: '#e11d74', img: '/gta6.jpg' },
  valo: { name: 'Valorant', color: '#ef4444', img: '/valo.jpg' },
  ff: { name: 'Free Fire', color: '#f97316', img: '/ff.jpg' },
  coc: { name: 'Clash of Clans', color: '#16a34a', img: '/coc.jpg' },
};

export const TOPICS = ['PMGC 2026', 'CEGC 2026'];

// Every post needs a region: 'india' or 'global'. The India/Global switch in the navbar filters by it.
// To add news: copy one block, give it a new id, and set publishedAt to the real time (UTC).
// The "2 mins ago" text is worked out from publishedAt and keeps counting up on the page.
export const POSTS = [
  {
    id: 1, region: 'india', game: 'bgmi', type: 'News', author: 'Amin',
    title: 'Team Soul qualify for PMGC Finals through Gauntlet Stage',
    publishedAt: '2026-11-28T08:30:00Z', image: '/soul-pmgc.jpg', topic: 'PMGC 2026',
    body: [
      'Team Soul have booked their place in the PMGC 2026 Finals, qualifying through the Gauntlet Stage.',
      'The squad now moves on to the finals stage. Stay with esports lobby.gg for match results, standings and player reactions.',
    ],
  },
  { id: 2, region: 'global', game: 'valo', type: 'Highlights', author: 'Lobby Desk', title: 'Ace clutch decides the Champions semifinal', publishedAt: '2026-11-28T04:30:00Z' },
  { id: 3, region: 'global', game: 'gta6', type: 'News', author: 'Lobby Desk', title: 'GTA 6 trailer breakdown: everything we spotted', publishedAt: '2026-11-28T02:30:00Z' },
  { id: 4, region: 'global', game: 'ff', type: 'Tournament', author: 'Lobby Desk', title: 'Free Fire India finals: day 2 recap', publishedAt: '2026-11-28T00:30:00Z' },
  { id: 5, region: 'global', game: 'pubg', type: 'Interview', author: 'Lobby Desk', title: 'Pro player on switching rosters mid-season', publishedAt: '2026-11-27T22:30:00Z' },
  { id: 6, region: 'global', game: 'coc', type: 'Stream', author: 'Lobby Desk', title: 'Live: war league base reviews', publishedAt: '2026-11-27T20:30:00Z' },
  { id: 7, region: 'global', game: 'bgmi', type: 'Memes', author: 'Lobby Desk', title: 'When the zone closes on your last med kit', publishedAt: '2026-11-27T08:30:00Z' },
  { id: 8, region: 'global', game: 'valo', type: 'Interview', author: 'Lobby Desk', title: 'Coach talks agent meta and map pool', publishedAt: '2026-11-27T07:30:00Z' },
  { id: 9, region: 'global', game: 'ff', type: 'Highlights', author: 'Lobby Desk', title: 'Top 5 booyah plays this week', publishedAt: '2026-11-26T08:30:00Z' },
  { id: 10, region: 'global', game: 'coc', type: 'News', author: 'Lobby Desk', title: 'New town hall update: what changes', publishedAt: '2026-11-26T07:30:00Z' },
  { id: 11, region: 'global', game: 'pubg', type: 'Tournament', author: 'Lobby Desk', title: 'Regional qualifiers bracket released', publishedAt: '2026-11-25T08:30:00Z', topic: 'PMGC 2026' },
  { id: 12, region: 'global', game: 'gta6', type: 'Memes', author: 'Lobby Desk', title: 'Vice City traffic is already a boss fight', publishedAt: '2026-11-25T07:30:00Z' },
];

export const sortedPosts = () => [...POSTS].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

export const SCHEDULE = [
  { game: 'pubg', event: 'PMGC 2026 · The Gauntlet, Istanbul', date: 'Nov 26–27', time: 'Times TBA', pmgc: true },
  { game: 'pubg', event: 'PMGC 2026 · Grand Finals, Istanbul', date: 'Dec 11–13', time: 'Times TBA', pmgc: true },
  { game: 'bgmi', event: 'BGMI Pro League Week 3', date: 'Dec 2', time: '6:00 PM' },
  { game: 'valo', event: 'Valorant Champions Tour: Semis', date: 'Dec 4', time: '5:30 PM' },
  { game: 'ff', event: 'Free Fire India Cup Finals', date: 'Dec 6', time: '4:00 PM' },
  { game: 'pubg', event: 'PUBG Regional Qualifiers', date: 'Dec 8', time: '7:00 PM' },
  { game: 'coc', event: 'CoC World Championship Qualifier', date: 'Dec 10', time: '8:30 PM' },
];

export const CREATORS = [
  { ini: 'AK', name: 'Arun “AK” Kumar', role: 'BGMI caster', game: 'bgmi' },
  { ini: 'SV', name: 'Sneha V.', role: 'Valorant analyst', game: 'valo' },
  { ini: 'RD', name: 'Rohit D.', role: 'Free Fire creator', game: 'ff' },
  { ini: 'MK', name: 'Meera K.', role: 'CoC strategist', game: 'coc' },
];

import channels from '../../data/channels.json';

// Reads public YouTube numbers for the channels listed in data/channels.json.
const API = 'https://www.googleapis.com/youtube/v3/channels';
const idCache = {};
let cache = null;

async function yt(params) {
  const r = await fetch(API + '?' + new URLSearchParams({ ...params, key: process.env.YOUTUBE_API_KEY }));
  if (!r.ok) throw new Error('YouTube API error ' + r.status);
  return r.json();
}

export default async function handler(req, res) {
  try {
    if (!process.env.YOUTUBE_API_KEY) throw new Error('YOUTUBE_API_KEY is not set');
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    if (cache && Date.now() - cache.t < 60000) return res.status(200).json(cache.data);

    // Turn @handles into channel IDs once and remember them.
    for (const s of channels) {
      if (!s.channelId && s.handle && !idCache[s.handle]) {
        const h = s.handle.startsWith('@') ? s.handle : '@' + s.handle;
        const d = await yt({ part: 'id', forHandle: h });
        idCache[s.handle] = d.items && d.items[0] && d.items[0].id;
      }
    }
    const ids = channels.map((s) => s.channelId || idCache[s.handle]).filter(Boolean);
    const found = {};
    for (let i = 0; i < ids.length; i += 50) {
      const d = await yt({ part: 'snippet,statistics', id: ids.slice(i, i + 50).join(',') });
      (d.items || []).forEach((c) => { found[c.id] = c; });
    }
    const streamers = channels.map((s) => {
      const id = s.channelId || idCache[s.handle];
      const c = found[id];
      if (!c) return null;
      const st = c.statistics || {};
      return {
        name: s.name || c.snippet.title,
        id,
        url: 'https://www.youtube.com/channel/' + id,
        subs: st.hiddenSubscriberCount ? null : Number(st.subscriberCount),
        views: Number(st.viewCount),
        videos: Number(st.videoCount),
        country: c.snippet.country || null,
      };
    }).filter(Boolean);
    const data = { updated: Date.now(), streamers };
    cache = { t: Date.now(), data };
    res.status(200).json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

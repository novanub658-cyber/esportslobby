import { getPublished } from '../../lib/public';

// Example: /api/posts?region=india&game=bgmi   (only published articles are ever returned)
export default async function handler(req, res) {
  const { region, game, topic } = req.query;
  let list = await getPublished(100);
  if (region === 'india' || region === 'global') list = list.filter((p) => p.region === region);
  if (typeof game === 'string') list = list.filter((p) => p.game === game);
  if (typeof topic === 'string') list = list.filter((p) => p.tags.includes(topic));
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  res.status(200).json({ posts: list });
}

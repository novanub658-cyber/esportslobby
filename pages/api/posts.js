import { GAMES, sortedPosts } from '../../data/content';

// Example: /api/posts?region=india&game=bgmi
export default function handler(req, res) {
  const { region, game, topic } = req.query;
  let list = sortedPosts();
  if (region === 'india' || region === 'global') list = list.filter((p) => p.region === region);
  if (typeof game === 'string' && GAMES[game]) list = list.filter((p) => p.game === game);
  if (typeof topic === 'string') list = list.filter((p) => p.topic === topic);
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  res.status(200).json({ posts: list });
}

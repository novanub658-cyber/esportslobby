import { createServerClient, serializeCookieHeader } from '@supabase/ssr';

// Server-side client that acts as the logged-in person (their cookies). All database rules apply to it.
export function createPagesServerClient({ req, res }) {
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return Object.keys(req.cookies || {}).map((name) => ({ name, value: req.cookies[name] ?? '' }));
      },
      setAll(list) {
        res.setHeader('Set-Cookie', list.map(({ name, value, options }) => serializeCookieHeader(name, value, options)));
      },
    },
  });
}

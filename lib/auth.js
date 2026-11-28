import { createPagesServerClient } from './supabase/server';

// Finds out who is logged in. getUser() asks Supabase to verify the login every time.
export async function getSessionProfile(ctx) {
  const supabase = createPagesServerClient(ctx);
  const { data } = await supabase.auth.getUser();
  const user = data && data.user;
  if (!user) return { supabase, user: null, profile: null };
  const { data: profile } = await supabase
    .from('profiles')
    .select('id,email,role,display_name,last_seen_at')
    .eq('id', user.id)
    .maybeSingle();
  return { supabase, user, profile: profile || null };
}

// For dashboard pages: not logged in -> login page. Wrong role -> a plain 404 (page looks like it does not exist).
export function withRole(roles, load) {
  return async (ctx) => {
    const s = await getSessionProfile(ctx);
    if (!s.user || !s.profile) return { redirect: { destination: '/admin/login', permanent: false } };
    if (!roles.includes(s.profile.role)) return { notFound: true };
    const last = s.profile.last_seen_at ? new Date(s.profile.last_seen_at).getTime() : 0;
    if (Date.now() - last > 5 * 60 * 1000) {
      await s.supabase.from('profiles').update({ last_seen_at: new Date().toISOString() }).eq('id', s.profile.id);
    }
    const result = load ? await load(ctx, s) : { props: {} };
    if (result.props) {
      result.props = { ...result.props, me: { email: s.profile.email, role: s.profile.role, name: s.profile.display_name || s.profile.email } };
    }
    return result;
  };
}

// For API routes: returns the session, or sends an error and returns null.
export async function requireApiRole(req, res, roles) {
  const s = await getSessionProfile({ req, res });
  if (!s.user || !s.profile) { res.status(401).json({ error: 'Please log in.' }); return null; }
  if (!roles.includes(s.profile.role)) { res.status(403).json({ error: 'You do not have permission to do this.' }); return null; }
  return s;
}

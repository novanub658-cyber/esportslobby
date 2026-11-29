import { createBrowserClient } from '@supabase/ssr';

// Used in the browser (login form, logout). Uses the public anon key only.
export const supabaseBrowser = (options) =>
  createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);

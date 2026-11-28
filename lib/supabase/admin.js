import { createClient } from '@supabase/supabase-js';

// Master client (bypasses the database rules). Only import this in API routes and getServerSideProps,
// and only AFTER checking the caller is the owner. Never use it in browser code.
let client;
export function adminClient() {
  if (!client) {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return client;
}

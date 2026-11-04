import { createClient } from "@supabase/supabase-js";

// Server-only Supabase access with the service role key. The browser never
// talks to Supabase directly; it goes through the password-protected API.

export function db() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase isn't connected yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local.");
  return createClient(url, key, { auth: { persistSession: false } });
}

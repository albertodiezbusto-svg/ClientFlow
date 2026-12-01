import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Only public/publishable keys belong in NEXT_PUBLIC_*; RLS enforces isolation.
export function createSupabaseBrowserClient() {
  if (!url || !key || url.includes("YOUR_PROJECT") || key.includes("YOUR_")) return null;
  return createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  });
}

import { createBrowserClient } from "@supabase/ssr";

// Supabase client for use in the browser (Client Components).
// The anon/publishable key is public-safe: access is controlled by RLS.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}

// True when Supabase is configured. Auth is optional, so the app still works
// (localStorage only) when these env vars are absent.
export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

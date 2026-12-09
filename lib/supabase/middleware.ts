import { createServerClient } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";

// Refreshes the Supabase auth session on each request and writes any updated
// auth cookies onto the response that next-intl already produced. Auth is
// optional: if Supabase is not configured, the response is returned unchanged.
export async function updateSession(
  request: NextRequest,
  response: NextResponse,
): Promise<NextResponse> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  try {
    // Touch the user to trigger a token refresh when needed.
    await supabase.auth.getUser();
  } catch {
    // Network/Supabase hiccup: don't block the page.
  }

  return response;
}

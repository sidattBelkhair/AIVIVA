import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Handles the sign-in link: Supabase redirects here with a `code`, which we
// exchange for a session cookie, then send the user back into the app.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ locale: string }> },
) {
  const { locale } = await params;
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? `/${locale}`;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Something went wrong — go home; the user simply stays signed out.
  return NextResponse.redirect(`${origin}/${locale}`);
}

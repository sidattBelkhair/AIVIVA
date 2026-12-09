import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { updateSession } from "./lib/supabase/middleware";

// In Next.js 16 the "middleware" file convention was renamed to "proxy"
// (see node_modules/next/dist/docs/messages/middleware-to-proxy.md).
// We chain two concerns:
//   1. next-intl: locale detection, locale cookie, redirect "/" -> "/<locale>".
//   2. Supabase: refresh the auth session cookie (optional — no-op if unset).
const handleI18n = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const response = handleI18n(request);
  return updateSession(request, response);
}

export const config = {
  // Run on every path except API routes, Next internals and files with an
  // extension (static assets).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};

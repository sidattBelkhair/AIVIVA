import { defineRouting } from "next-intl/routing";

// The three UI locales. English is the default so the demo opens in English
// for judges (section 2 of CLAUDE.md). Arabic is rendered right-to-left.
export const routing = defineRouting({
  locales: ["ar", "fr", "en"],
  defaultLocale: "en",
  // Every path is prefixed with its locale: /en, /fr, /ar.
  localePrefix: "always",
  // Remember the chosen locale in a cookie (section 4).
  localeCookie: true,
  // Detect the initial locale from the Accept-Language header.
  localeDetection: true,
});

export type Locale = (typeof routing.locales)[number];

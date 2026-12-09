import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Points the plugin at the request config above (./i18n/request.ts is the
// default it looks for).
const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Keep the Tailwind v4 Turbopack CSS rule from the scaffold.
  turbopack: {
    // Pin the workspace root to this folder so Next does not walk up to the
    // home directory (which has its own package-lock.json).
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);

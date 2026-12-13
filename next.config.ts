import type { NextConfig } from "next";

/**
 * BooBoo Travels is a fully static site (Cloudflare Pages).
 * - Public pages are prerendered at build time from Supabase.
 * - The admin (/admin) is a client-side app that talks to Supabase directly,
 *   protected by Supabase Auth + Row Level Security.
 * - "Publish" in the admin triggers a Cloudflare Pages deploy hook to rebuild.
 *
 * Cache Components and Partial Prefetching are not supported with
 * `output: 'export'`, so they stay off (see node_modules/next/dist/docs/app/guides/static-exports.md).
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    // No Next.js image server in a static export.
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

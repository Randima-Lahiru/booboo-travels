import { seedContent } from "@/content/seed";
import { fetchSiteContent, publishedOnly } from "@/lib/site-data";
import { getBuildSupabase } from "@/lib/supabase/build";
import type { Destination, SiteContent, Tour } from "@/lib/types";

/**
 * Loads all public content once per build (server only: imports the seed).
 *
 * - With Supabase configured: reads published rows (RLS enforces this).
 *   Any error fails the build, so a broken connection never publishes an empty site.
 * - Without Supabase env vars: falls back to src/content/seed.ts so the site
 *   can be developed before the project is linked.
 */
let cached: Promise<SiteContent> | null = null;
let cachedAt = 0;

/**
 * Production builds read the database once. In `next dev` the result is kept
 * for a few seconds only, so changes saved in the admin show on reload.
 */
const DEV_CACHE_MS = 3000;

export function getSiteContent(): Promise<SiteContent> {
  const stale = process.env.NODE_ENV !== "production" && Date.now() - cachedAt > DEV_CACHE_MS;
  if (!cached || stale) {
    cached = load();
    cachedAt = Date.now();
    // Don't keep a failed read (e.g. a network blip) for the rest of the session.
    cached.catch(() => {
      cached = null;
    });
  }
  return cached;
}

async function load(): Promise<SiteContent> {
  const supabase = getBuildSupabase();
  if (!supabase) {
    console.warn("[content] Supabase is not configured; using src/content/seed.ts");
    return publishedOnly(seedContent);
  }
  return fetchSiteContent(supabase);
}

export async function getTour(slug: string): Promise<Tour | undefined> {
  return (await getSiteContent()).tours.find((t) => t.slug === slug);
}

export async function getDestination(slug: string): Promise<Destination | undefined> {
  return (await getSiteContent()).destinations.find((d) => d.slug === slug);
}

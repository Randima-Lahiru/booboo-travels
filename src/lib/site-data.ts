import type { SupabaseClient } from "@supabase/supabase-js";
import { mergePages } from "@/lib/pages";
import { normalizeTheme } from "@/lib/theme";
import type {
  Destination,
  Experience,
  Faq,
  GalleryPhoto,
  Homepage,
  PageContentRow,
  SiteContent,
  SiteSettings,
  Testimonial,
  ThemeRow,
  Tour,
} from "@/lib/types";

/**
 * Reads all site content from Supabase. Shared by the build (anon key, so RLS
 * only returns published rows) and the admin preview (signed-in admin, so
 * drafts are returned too and filtered here unless `includeDrafts`).
 *
 * Client-safe: does not import the seed.
 */
export async function fetchSiteContent(supabase: SupabaseClient, { includeDrafts = false } = {}): Promise<SiteContent> {
  const bySort = { ascending: true } as const;
  const list = (table: string) => {
    const q = supabase.from(table).select("*").order("sort_order", bySort);
    return includeDrafts ? q : q.eq("is_published", true);
  };

  const [settings, homepage, theme, pages, tours, destinations, experiences, testimonials, faqs, gallery] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", 1).single(),
    supabase.from("homepage").select("*").eq("id", 1).single(),
    supabase.from("theme").select("*").eq("id", 1).maybeSingle(),
    supabase.from("page_content").select("key, content"),
    list("tours"),
    list("destinations"),
    list("experiences"),
    list("testimonials"),
    list("faqs"),
    list("gallery_photos"),
  ]);

  const required = { settings, homepage, tours, destinations, experiences, testimonials, faqs, gallery };
  for (const [name, res] of Object.entries(required)) {
    if (res.error) throw new Error(`[content] Could not load ${name} from Supabase: ${res.error.message}`);
  }
  // theme/page_content arrive with a later migration: until it is applied, use the defaults.
  for (const [name, res] of Object.entries({ theme, page_content: pages })) {
    if (res.error && !isMissingTable(res.error)) throw new Error(`[content] Could not load ${name} from Supabase: ${res.error.message}`);
    if (res.error) console.warn(`[content] Table ${name} not found; using defaults. Run \`npm run db:push\`.`);
  }

  return {
    theme: normalizeTheme((theme.data as ThemeRow | null) ?? null),
    pages: mergePages(((pages.data ?? []) as PageContentRow[]) ?? []),
    settings: settings.data as SiteSettings,
    homepage: homepage.data as Homepage,
    tours: (tours.data ?? []) as Tour[],
    destinations: (destinations.data ?? []) as Destination[],
    experiences: (experiences.data ?? []) as Experience[],
    testimonials: (testimonials.data ?? []) as Testimonial[],
    faqs: (faqs.data ?? []) as Faq[],
    gallery: (gallery.data ?? []) as GalleryPhoto[],
  };
}

export function isMissingTable(error: { code?: string; message?: string }): boolean {
  return error.code === "PGRST205" || error.code === "42P01" || /does not exist|could not find the table/i.test(error.message ?? "");
}

/** Keeps published rows only, in sort order (used for the seed fallback). */
export function publishedOnly(c: SiteContent): SiteContent {
  const sort = <T extends { sort_order: number }>(a: T[]) => [...a].sort((x, y) => x.sort_order - y.sort_order);
  return {
    ...c,
    tours: sort(c.tours.filter((t) => t.is_published)),
    destinations: sort(c.destinations.filter((d) => d.is_published)),
    experiences: sort(c.experiences.filter((e) => e.is_published)),
    testimonials: sort(c.testimonials.filter((t) => t.is_published)),
    faqs: sort(c.faqs.filter((f) => f.is_published)),
    gallery: sort(c.gallery.filter((g) => g.is_published)),
  };
}

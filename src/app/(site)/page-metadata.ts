import type { Metadata } from "next";
import { getSiteContent } from "@/lib/content";
import type { SeoPageKey } from "@/lib/pages";

/** Title and description for a page, from Admin → that page → SEO. */
export async function pageMetadata(key: SeoPageKey): Promise<Metadata> {
  const page = (await getSiteContent()).pages[key];
  return { title: page.seo_title || undefined, description: page.seo_description || undefined };
}

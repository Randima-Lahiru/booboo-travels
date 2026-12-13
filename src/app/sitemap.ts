import type { MetadataRoute } from "next";
import { getSiteContent } from "@/lib/content";
import { STATIC_PAGES } from "@/lib/nav";

export const dynamic = "force-static";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { tours, destinations } = await getSiteContent();
  return [
    ...STATIC_PAGES.map((p) => ({ url: `${SITE_URL}${p}` })),
    ...tours.map((t) => ({ url: `${SITE_URL}/tours/${t.slug}/` })),
    ...destinations.map((d) => ({ url: `${SITE_URL}/destinations/${d.slug}/` })),
  ];
}

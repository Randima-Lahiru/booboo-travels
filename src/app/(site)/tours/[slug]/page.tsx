import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TourView } from "@/components/views/TourView";
import { getSiteContent, getTour } from "@/lib/content";

// Static export: every tour page is built ahead of time; unknown slugs 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  const { tours } = await getSiteContent();
  // A static export needs at least one entry; "_none" only renders a 404.
  return tours.length ? tours.map((t) => ({ slug: t.slug })) : [{ slug: "_none" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const tour = await getTour((await params).slug);
  if (!tour) return {};
  // seo_title already carries the brand, so skip the layout's "| BooBoo Travels" template.
  return { title: tour.seo_title ? { absolute: tour.seo_title } : tour.title, description: tour.seo_description || tour.summary };
}

export default async function TourPage({ params }: { params: Promise<{ slug: string }> }) {
  const tour = await getTour((await params).slug);
  if (!tour) notFound();
  return <TourView content={await getSiteContent()} tour={tour} />;
}

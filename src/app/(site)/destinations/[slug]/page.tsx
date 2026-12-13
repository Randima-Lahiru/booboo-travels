import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DestinationView } from "@/components/views/DestinationView";
import { getDestination, getSiteContent } from "@/lib/content";

export const dynamicParams = false;

export async function generateStaticParams() {
  const { destinations } = await getSiteContent();
  // A static export needs at least one entry; "_none" only renders a 404.
  return destinations.length ? destinations.map((d) => ({ slug: d.slug })) : [{ slug: "_none" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await getDestination((await params).slug);
  if (!d) return {};
  return { title: d.seo_title ? { absolute: d.seo_title } : d.name, description: d.seo_description || d.summary };
}

export default async function DestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  const d = await getDestination((await params).slug);
  if (!d) notFound();
  return <DestinationView content={await getSiteContent()} destination={d} />;
}

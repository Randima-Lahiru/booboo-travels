import { DestinationCard } from "@/components/site/cards";
import { PageHero } from "@/components/site/PageHero";
import type { SiteContent } from "@/lib/types";

export function DestinationsView({ content }: { content: SiteContent }) {
  const copy = content.pages.destinations;
  return (
    <>
      <PageHero image={copy.hero_image || null}
        video={copy.hero_video || null} imageAlt={copy.hero_image_alt} crumbs={[{ label: "Destinations" }]} title={copy.hero_title} text={copy.hero_text} />
      <section className="section">
        <div className="wrap flex flex-col gap-10">
          <div className="grid gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-4">
            {content.destinations.map((d) => (
              <DestinationCard key={d.slug} destination={d} bestPrefix={content.pages["destination-detail"].best_prefix} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

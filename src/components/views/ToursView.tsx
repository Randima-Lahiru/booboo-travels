import Link from "next/link";
import { TourCard } from "@/components/site/cards";
import { Emph } from "@/components/site/Emph";
import { PageHero } from "@/components/site/PageHero";
import { tourCardLabels } from "@/components/views/SiteFrame";
import type { SiteContent } from "@/lib/types";

export function ToursView({ content }: { content: SiteContent }) {
  const copy = content.pages.tours;
  const ordered = [...content.tours].sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.sort_order - b.sort_order);
  return (
    <>
      <PageHero image={copy.hero_image || null}
        video={copy.hero_video || null} imageAlt={copy.hero_image_alt} crumbs={[{ label: "Tours" }]} title={copy.hero_title} text={copy.hero_text} />
      <section className="section">
        <div className="wrap flex flex-col gap-10">
          <p className="text-sm text-mute">
            {ordered.length} {copy.count_label}
          </p>
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {ordered.map((t) => (
              <TourCard key={t.slug} tour={t} labels={tourCardLabels(content)} />
            ))}
          </div>
        </div>
      </section>
      {(copy.cta_title || copy.cta_button_label) && (
        <section className="bg-sand">
          <div className="wrap flex flex-wrap items-center justify-between gap-8 py-24">
            <div className="flex max-w-2xl flex-col gap-4">
              {copy.cta_eyebrow && <span className="eyebrow">{copy.cta_eyebrow}</span>}
              {copy.cta_title && (
                <h2 className="display-2">
                  <Emph text={copy.cta_title} />
                </h2>
              )}
            </div>
            {copy.cta_button_label && (
              <Link href="/custom-tour/" className="btn btn-solid">
                {copy.cta_button_label}
              </Link>
            )}
          </div>
        </section>
      )}
    </>
  );
}

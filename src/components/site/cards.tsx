import Link from "next/link";
import { daysLabel, formatUsd } from "@/lib/format";
import { REGION_LABELS, TOUR_CATEGORY_LABELS, type Destination, type Tour } from "@/lib/types";

export type TourCardLabels = { from: string; perPerson: string; view: string };

const DEFAULT_TOUR_LABELS: TourCardLabels = { from: "From", perPerson: "pp", view: "View itinerary" };

export function TourCard({ tour, labels = DEFAULT_TOUR_LABELS }: { tour: Tour; labels?: TourCardLabels }) {
  const href = `/tours/${tour.slug}/`;
  return (
    <article className="card-zoom flex flex-col gap-5">
      <Link href={href} className="relative block aspect-[4/5] overflow-hidden bg-stone">
        {tour.cover_image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={tour.cover_image_url} alt="" loading="lazy" className="size-full object-cover" />
        )}
        <span className="absolute top-4.5 left-4.5 bg-porcelain px-3.5 py-1.5 text-[11px] uppercase tracking-[0.18em] text-copy">{daysLabel(tour.days)}</span>
        <span className="absolute top-4.5 right-4.5 bg-ink/85 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-on-dark">{TOUR_CATEGORY_LABELS[tour.category]}</span>
      </Link>
      <div className="flex flex-col gap-2.5">
        <span className="eyebrow">{tour.route}</span>
        <h3 className="display-3">
          <Link href={href}>{tour.title}</Link>
        </h3>
        <p className="font-light text-mute">{tour.summary}</p>
        <div className="mt-1.5 flex items-baseline justify-between border-t border-rule pt-3.5">
          <span className="text-sm">
            {labels.from} <strong className="font-medium">{formatUsd(tour.price_from_usd)}</strong>
            {tour.price_from_usd != null && labels.perPerson ? ` ${labels.perPerson}` : ""}
          </span>
          <Link href={href} className="link-underline">
            {labels.view}
          </Link>
        </div>
      </div>
    </article>
  );
}

export function DestinationCard({ destination, bestPrefix = "Best" }: { destination: Destination; bestPrefix?: string }) {
  return (
    <Link href={`/destinations/${destination.slug}/`} className="card-zoom flex flex-col gap-3.5">
      <span className="relative block aspect-[4/5] overflow-hidden bg-stone">
        {destination.hero_image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={destination.hero_image_url} alt="" loading="lazy" className="size-full object-cover" />
        )}
        {destination.best_months && (
          <span className="absolute bottom-3.5 left-3.5 bg-porcelain px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-copy">
            {bestPrefix} {destination.best_months}
          </span>
        )}
      </span>
      <span className="eyebrow">{REGION_LABELS[destination.region]}</span>
      <span className="display-3">{destination.name}</span>
      <span className="font-light text-mute">{destination.summary}</span>
    </Link>
  );
}

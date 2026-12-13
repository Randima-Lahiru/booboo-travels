import Link from "next/link";
import { paragraphs } from "@/components/site/Emph";
import { InquiryForm } from "@/components/site/InquiryForm";
import { PageHero } from "@/components/site/PageHero";
import { daysLabel, formatUsd } from "@/lib/format";
import type { SiteContent, Tour } from "@/lib/types";

export function TourView({ content, tour }: { content: SiteContent; tour: Tour }) {
  const copy = content.pages["tour-detail"];
  const price = formatUsd(tour.price_from_usd);
  const pricePp = tour.price_from_usd != null && copy.per_person ? `${price} ${copy.per_person}` : price;

  return (
    <>
      <PageHero
        image={tour.cover_image_url}
        video={tour.cover_video_url}
        imageAlt={tour.title}
        crumbs={[{ label: content.pages.tours.hero_title || "Tours", href: "/tours/" }, { label: tour.title }]}
        title={tour.title}
        text={tour.summary}
        minHeight="min-h-[560px] md:min-h-[680px]"
      >
        <dl className="grid max-w-3xl grid-cols-2 border-t border-on-dark/30 md:grid-cols-4">
          {[
            [copy.duration_label, daysLabel(tour.days)],
            [copy.style_label, copy.style_value],
            [copy.best_time_label, tour.best_months],
            [copy.from_label, pricePp],
          ]
            .filter(([k, v]) => k && v)
            .map(([k, v]) => (
              <div key={k} className="flex flex-col gap-0.5 pt-4 pr-5">
                <dt className="eyebrow text-[11px]">{k}</dt>
                <dd className="font-display text-2xl text-heading-on-dark">{v}</dd>
              </div>
            ))}
        </dl>
      </PageHero>

      <section className="section">
        <div className="wrap grid items-start gap-12 lg:grid-cols-[7fr_4fr] lg:gap-22">
          <div className="flex min-w-0 flex-col gap-16">
            <div className="flex flex-col gap-5">
              {copy.overview_label && <span className="eyebrow">{copy.overview_label}</span>}
              {paragraphs(tour.overview).map((p, i) => (
                <p key={i} className="lede">
                  {p}
                </p>
              ))}
              {tour.highlights.length > 0 && (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {tour.highlights.map((h, i) => (
                    <li key={i} className="flex gap-3">
                      <span aria-hidden="true" className="text-gold-text">
                        ✓
                      </span>
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {tour.itinerary.length > 0 && (
              <div className="flex flex-col gap-3">
                {copy.itinerary_eyebrow && <span className="eyebrow">{copy.itinerary_eyebrow}</span>}
                <h2 className="display-2 mb-4">{copy.itinerary_title}</h2>
                <ol className="border-b border-rule">
                  {tour.itinerary.map((d, i) => (
                    <li key={`${i}-${d.title}`}>
                      <details open={i === 0} className="border-t border-rule">
                        <summary className="grid cursor-pointer list-none grid-cols-[64px_1fr] gap-4 py-5 md:grid-cols-[88px_1fr] [&::-webkit-details-marker]:hidden">
                          <span className="eyebrow pt-1.5">
                            {copy.day_label} {i + 1}
                          </span>
                          <span className="flex flex-col">
                            <span className="font-display text-[22px] text-heading">{d.title}</span>
                            {d.overnight && (
                              <span className="text-[13px] text-mute">
                                {copy.overnight_label} {d.overnight}
                              </span>
                            )}
                          </span>
                        </summary>
                        <div className="flex flex-col gap-2 pb-6 pl-[80px] md:pl-[104px]">
                          <p className="max-w-[62ch] font-light text-body">{d.description}</p>
                          {d.meta && <span className="text-[13px] text-mute">{d.meta}</span>}
                        </div>
                      </details>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {(tour.included.length > 0 || tour.excluded.length > 0) && (
              <div className="grid gap-10 md:grid-cols-2">
                {tour.included.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <h2 className="display-3">{copy.included_title}</h2>
                    <ul className="flex flex-col gap-2.5">
                      {tour.included.map((item, i) => (
                        <li key={i} className="border-t border-line pt-2.5">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {tour.excluded.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <h2 className="display-3">{copy.excluded_title}</h2>
                    <ul className="flex flex-col gap-2.5 text-mute">
                      {tour.excluded.map((item, i) => (
                        <li key={i} className="border-t border-line pt-2.5">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {tour.good_to_know.length > 0 && (
              <div className="flex flex-col gap-3">
                <h2 className="display-3">{copy.good_to_know_title}</h2>
                <dl>
                  {tour.good_to_know.map((g, i) => (
                    <div key={i} className="grid gap-1 border-t border-line py-3 sm:grid-cols-[160px_1fr] sm:gap-4">
                      <dt className="eyebrow text-[11px]">{g.label}</dt>
                      <dd className="font-light">{g.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {tour.gallery.length > 0 && (
              <div className="flex flex-col gap-4">
                <h2 className="display-3">{copy.photos_title}</h2>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  {tour.gallery.map((p, i) => (
                    <div key={i} className="card-zoom aspect-[4/5] overflow-hidden bg-stone">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt={p.alt} loading="lazy" className="size-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside aria-label="Request this tour" className="flex flex-col gap-5 border border-line bg-card p-8 lg:sticky lg:top-6">
            <div className="flex flex-col gap-1">
              <span className="eyebrow text-[11px]">{copy.sidebar_eyebrow}</span>
              <span className="font-display text-[46px] leading-none text-heading">{price}</span>
              <span className="text-sm text-mute">{tour.price_note}</span>
            </div>
            <InquiryForm kind="tour" copy={content.pages.forms} tourSlug={tour.slug} withInterests={false} submitLabel={copy.request_button_label} messagePlaceholder={copy.message_placeholder} />
            {copy.change_link_label && (
              <Link href="/custom-tour/" className="self-center border-b border-current py-1 text-sm">
                {copy.change_link_label}
              </Link>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}

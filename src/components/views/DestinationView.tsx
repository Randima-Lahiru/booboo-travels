import Link from "next/link";
import { TourCard } from "@/components/site/cards";
import { paragraphs } from "@/components/site/Emph";
import { PageHero } from "@/components/site/PageHero";
import { tourCardLabels } from "@/components/views/SiteFrame";
import { fillTokens } from "@/lib/pages";
import { REGION_LABELS, type Destination, type SiteContent } from "@/lib/types";

export function DestinationView({ content, destination: d }: { content: SiteContent; destination: Destination }) {
  const copy = content.pages["destination-detail"];
  const related = content.tours.filter((t) => t.route.toLowerCase().includes(d.name.toLowerCase().split(" ")[0])).slice(0, 3);
  const guide = [...d.things_to_do, ...d.eat, ...d.stay];

  return (
    <>
      <PageHero
        image={d.hero_image_url}
        video={d.hero_video_url}
        imageAlt={d.name}
        crumbs={[{ label: content.pages.destinations.hero_title || "Destinations", href: "/destinations/" }, { label: d.name }]}
        eyebrow={REGION_LABELS[d.region]}
        title={d.name}
        text={d.summary}
        minHeight="min-h-[560px] md:min-h-[720px]"
      >
        {d.facts.length > 0 && (
          <dl className="grid max-w-4xl grid-cols-2 border-t border-on-dark/30 md:grid-cols-4">
            {d.facts.map((f, i) => (
              <div key={i} className="flex flex-col gap-0.5 pt-4 pr-5">
                <dt className="eyebrow text-[11px]">{f.label}</dt>
                <dd className="font-display text-2xl text-heading-on-dark">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </PageHero>

      <section className="section">
        <div className="wrap flex flex-col gap-12">
          <div className="flex flex-col gap-5">
            {copy.why_go_label && <span className="eyebrow">{copy.why_go_label}</span>}
            {paragraphs(d.intro).map((p, i) => (
              <p key={i} className="lede">
                {p}
              </p>
            ))}
          </div>

          {guide.length > 0 && (
            <div className="grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
              {guide.map((i, n) => (
                <div key={n} className="flex flex-col gap-2 border-t border-rule pt-6 pb-8">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-2xl">{i.title}</h3>
                    <span className="eyebrow text-[11px]">{i.tag}</span>
                  </div>
                  <p className="font-light text-mute">{i.text}</p>
                </div>
              ))}
            </div>
          )}

          {d.local_tip && (
            <div className="surface-dark p-8 md:p-11">
              {copy.local_tip_label && <span className="eyebrow text-[11px]">{copy.local_tip_label}</span>}
              <p className="mt-2 font-display text-2xl italic leading-snug text-heading-on-dark">{d.local_tip}</p>
            </div>
          )}

          {d.travel_times.length > 0 && (
            <div className="flex max-w-xl flex-col gap-3">
              {copy.travel_times_title && <h2 className="display-3">{copy.travel_times_title}</h2>}
              <ul>
                {d.travel_times.map((t, i) => (
                  <li key={i} className="flex justify-between gap-3 border-t border-line py-3">
                    <span>{t.from}</span>
                    <span className="text-mute tabular-nums">{t.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="section bg-sand">
          <div className="wrap flex flex-col gap-10">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <h2 className="display-2">{fillTokens(copy.related_title, { name: d.name })}</h2>
              {copy.related_button_label && (
                <Link href="/tours/" className="btn btn-ghost">
                  {copy.related_button_label}
                </Link>
              )}
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((t) => (
                <TourCard key={t.slug} tour={t} labels={tourCardLabels(content)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

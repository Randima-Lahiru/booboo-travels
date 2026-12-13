import Link from "next/link";
import { Emph, paragraphs } from "@/components/site/Emph";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/views/HomeView";
import type { SiteContent } from "@/lib/types";

const MAX_GUEST_PHOTOS = 9;

export function AboutView({ content }: { content: SiteContent }) {
  const { settings, homepage, gallery } = content;
  const copy = content.pages.about;
  const guestPhotos = gallery.filter((p) => p.category === "guests").slice(0, MAX_GUEST_PHOTOS);
  // Empty story fields reuse the homepage "Meet your guide" content.
  const storyTitle = copy.story_title || homepage.guide_heading;
  const storyText = copy.story_text || homepage.guide_text;
  const portrait = copy.story_image || homepage.guide_image_url;

  return (
    <>
      <PageHero image={copy.hero_image || null}
        video={copy.hero_video || null} imageAlt={copy.hero_image_alt} crumbs={[{ label: "About" }]} title={copy.hero_title} text={copy.hero_text} />

      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-[5fr_6fr] lg:gap-28">
          {portrait ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={portrait} alt={homepage.guide_name || "Our guide"} className="aspect-[4/5] w-full object-cover" />
          ) : (
            <div role="img" aria-label="Guide portrait placeholder" className="flex aspect-[4/5] items-center justify-center border border-rule bg-stone text-sm text-mute">
              Guide portrait (add in Admin → About)
            </div>
          )}
          <div className="flex flex-col gap-6">
            {copy.story_eyebrow && <span className="eyebrow">{copy.story_eyebrow}</span>}
            <h2 className="display-2">
              <Emph text={storyTitle} />
            </h2>
            {paragraphs(storyText).map((p, i) => (
              <p key={i} className="lede">
                {p}
              </p>
            ))}
            {copy.story_button_label && (
              <Link href="/custom-tour/" className="btn btn-solid self-start">
                {copy.story_button_label}
              </Link>
            )}
          </div>
        </div>
      </section>

      {copy.values.length > 0 && (
        <section className="section border-t border-line">
          <div className="wrap grid gap-12 lg:grid-cols-[4fr_7fr] lg:gap-28">
            <div className="flex flex-col gap-4">
              {copy.values_eyebrow && <span className="eyebrow">{copy.values_eyebrow}</span>}
              {copy.values_title && (
                <h2 className="display-2">
                  <Emph text={copy.values_title} />
                </h2>
              )}
            </div>
            <div className="grid gap-x-12 sm:grid-cols-2">
              {copy.values.map((v, i) => (
                <div key={i} className="flex flex-col gap-2.5 border-t border-rule pt-7 pb-9">
                  <h3 className="font-display text-2xl">{v.title}</h3>
                  <p className="font-light text-mute">{v.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {copy.timeline.length > 0 && (
        <section className="section bg-sand">
          <div className="wrap flex flex-col gap-10">
            <SectionHeading eyebrow={copy.timeline_eyebrow} title={copy.timeline_title} />
            <ol className="border-b border-rule">
              {copy.timeline.map((t, i) => (
                <li key={i} className="grid gap-2 border-t border-rule py-6 md:grid-cols-[140px_1fr_2fr] md:gap-8">
                  <span className="font-display text-3xl text-gold-text">{t.year}</span>
                  <h3 className="display-3">{t.title}</h3>
                  <p className="font-light text-mute">{t.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="section bg-sand" aria-labelledby="guest-moments">
        <div className="wrap flex flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-7">
            <div className="flex max-w-2xl flex-col gap-4">
              {copy.guests_eyebrow && <span className="eyebrow">{copy.guests_eyebrow}</span>}
              <h2 id="guest-moments" className="display-2">
                <Emph text={copy.guests_title} />
              </h2>
              {copy.guests_text && <p className="lede">{copy.guests_text}</p>}
            </div>
            {guestPhotos.length > 0 && copy.guests_button_label && (
              <Link href="/gallery/" className="btn btn-ghost">
                {copy.guests_button_label}
              </Link>
            )}
          </div>

          {guestPhotos.length > 0 ? (
            <div className="columns-2 gap-3 md:columns-3 md:gap-4">
              {guestPhotos.map((p) => (
                <figure key={p.id ?? p.image_url} className="card-zoom relative mb-3 break-inside-avoid overflow-hidden bg-stone md:mb-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image_url} alt={p.caption || "Our guide with guests"} loading="lazy" className="block w-full" />
                  {(p.caption || p.place) && (
                    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent px-3 pt-8 pb-2.5 text-xs text-on-dark md:px-4 md:pb-3 md:text-[13px]">
                      {[p.caption, p.place].filter(Boolean).join(" · ")}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          ) : (
            // Shown until the first guest photo is added (Gallery, category "With our guests").
            <div className="grid gap-3 sm:grid-cols-3 md:gap-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  role={i === 0 ? "img" : undefined}
                  aria-label={i === 0 ? "Guest photo placeholders" : undefined}
                  aria-hidden={i === 0 ? undefined : true}
                  className={`${i === 0 ? "flex" : "hidden sm:flex"} aspect-[4/3] items-center justify-center border border-dashed border-rule bg-porcelain p-4 text-center text-xs text-mute`}
                >
                  {i === 0 ? "Photos with guests: add in Admin → Gallery, category “With our guests”" : "Guest photo"}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section surface-dark">
        <div className="wrap flex flex-col gap-10">
          {copy.credentials_eyebrow && <span className="eyebrow">{copy.credentials_eyebrow}</span>}
          <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [copy.credentials_licence_label, settings.licence_note],
              [copy.credentials_languages_label, settings.languages],
              [copy.credentials_based_label, settings.address],
              [copy.credentials_replies_label, settings.reply_hours],
            ]
              .filter(([k]) => k)
              .map(([k, v]) => (
                <div key={k} className="flex flex-col gap-1.5 border-l border-on-dark/25 pl-5">
                  <dt className="eyebrow text-[11px]">{k}</dt>
                  <dd className="font-display text-2xl text-heading-on-dark">{v || "—"}</dd>
                </div>
              ))}
          </dl>
        </div>
      </section>
    </>
  );
}

import Link from "next/link";
import { DestinationCard, TourCard } from "@/components/site/cards";
import { CountUp } from "@/components/site/CountUp";
import { Emph, paragraphs } from "@/components/site/Emph";
import { FaqList } from "@/components/site/FaqList";
import { HeroMedia } from "@/components/site/HeroMedia";
import { InquiryForm } from "@/components/site/InquiryForm";
import { ReviewCarousel } from "@/components/site/ReviewCarousel";
import { tourCardLabels } from "@/components/views/SiteFrame";
import type { HomeSectionKey, SiteContent } from "@/lib/types";

export function HomeView({ content }: { content: SiteContent }) {
  const visible = content.homepage.sections.filter((s) => s.visible).map((s) => s.key);
  return (
    <>
      <Hero content={content} />
      {visible.map((key) => (
        <Section key={key} sectionKey={key} content={content} />
      ))}
    </>
  );
}

function Hero({ content }: { content: SiteContent }) {
  const { homepage } = content;
  const copy = content.pages.home;
  return (
    <section id="home-hero" className="surface-dark relative flex min-h-[640px] items-end overflow-hidden md:min-h-[880px]">
      <HeroMedia image={homepage.hero_image_url} imageAlt="" video={homepage.hero_video_url} />
      <div aria-hidden="true" className="absolute inset-0 bg-ink/10" />
      <div aria-hidden="true" className="hero-shade-home absolute inset-0" />
      <div className="wrap relative flex flex-col gap-7 pt-44 pb-14">
        <span className="flex flex-wrap items-center gap-3.5 text-xs uppercase tracking-[0.32em]">
          {homepage.hero_eyebrow}
          {content.settings.founded_year && <span className="bg-coral px-2.5 py-1 tracking-[0.2em] text-white">Since {content.settings.founded_year}</span>}
        </span>
        <h1 className="display-1 max-w-4xl">
          <Emph text={homepage.hero_title} />
        </h1>
        <p className="max-w-[540px] text-lg font-light opacity-90">{homepage.hero_text}</p>
        <div className="flex flex-wrap gap-3.5">
          {homepage.hero_cta_label && (
            <Link href="/custom-tour/" className="btn btn-light">
              {homepage.hero_cta_label}
            </Link>
          )}
          {copy.hero_secondary_label && (
            <Link href="/tours/" className="btn border-on-dark/70">
              {copy.hero_secondary_label}
            </Link>
          )}
        </div>
        {homepage.hero_caption && <span className="text-xs uppercase tracking-[0.14em] opacity-80">{homepage.hero_caption}</span>}
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, action, id }: { eyebrow: string; title: string; action?: React.ReactNode; id?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-7">
      <div className="flex max-w-2xl flex-col gap-4">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2 id={id} className="display-2">
          <Emph text={title} />
        </h2>
      </div>
      {action}
    </div>
  );
}

function Section({ sectionKey, content }: { sectionKey: HomeSectionKey; content: SiteContent }) {
  const { homepage, settings } = content;
  const copy = content.pages.home;
  const id = `home-${sectionKey}`;

  switch (sectionKey) {
    case "trust":
      return (
        <section id={id} aria-label="Credentials" className="border-b border-line">
          <div className="wrap flex flex-col gap-4 pt-10 pb-7">
            <dl className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {homepage.trust_items.map((t, i) => (
                <div key={`${i}-${t.label}`} className="flex flex-col-reverse gap-1 border-l border-rule pl-5">
                  <dt className="text-sm text-mute">{t.label}</dt>
                  <dd className="font-display text-[34px] leading-tight text-heading">
                    {t.auto === "tour_count" ? (
                      <CountUp value={content.tours.length} suffix={content.tours.length === 1 ? " tour" : " tours"} />
                    ) : (
                      t.figure
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            {copy.trust_note && homepage.trust_items.some((t) => !t.auto && t.figure.includes("*")) && <p className="text-xs text-mute">{copy.trust_note}</p>}
          </div>
        </section>
      );

    case "guide":
      return (
        <section id={id} className="section">
          <div className="wrap grid items-center gap-12 lg:grid-cols-[5fr_6fr] lg:gap-28">
            <div className="relative">
              {homepage.guide_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={homepage.guide_image_url} alt={homepage.guide_name} className="aspect-[4/5] w-full object-cover" />
              ) : (
                <div role="img" aria-label="Guide portrait placeholder" className="flex aspect-[4/5] w-full items-center justify-center border border-rule bg-stone text-sm text-mute">
                  Guide portrait (add in Admin → Homepage)
                </div>
              )}
            </div>
            <div className="flex min-w-0 flex-col gap-7">
              {copy.guide_eyebrow && <span className="eyebrow">{copy.guide_eyebrow}</span>}
              <h2 className="display-2">
                <Emph text={homepage.guide_heading} />
              </h2>
              {paragraphs(homepage.guide_text).map((p, i) => (
                <p key={i} className="lede">
                  {p}
                </p>
              ))}
              <div className="flex flex-wrap items-center gap-6">
                {copy.guide_button_label && (
                  <Link href="/about/" className="btn btn-ghost">
                    {copy.guide_button_label}
                  </Link>
                )}
                {homepage.guide_name && <span className="font-display text-[28px] italic text-gold-text">— {homepage.guide_name}</span>}
              </div>
            </div>
          </div>
        </section>
      );

    case "tours": {
      const tours = content.tours.filter((t) => t.show_on_home).slice(0, 6);
      if (tours.length === 0) return null;
      return (
        <section id={id} className="section bg-sand">
          <div className="wrap flex flex-col gap-12">
            <SectionHeading eyebrow={copy.tours_eyebrow} title={copy.tours_title} />
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {tours.map((t) => (
                <TourCard key={t.slug} tour={t} labels={tourCardLabels(content)} />
              ))}
            </div>
            {copy.tours_button_label && (
              <div className="flex justify-center">
                <Link href="/tours/" className="btn btn-ghost">
                  {copy.tours_button_label}
                </Link>
              </div>
            )}
          </div>
        </section>
      );
    }

    case "destinations": {
      const dests = content.destinations.filter((d) => d.show_on_home).slice(0, 4);
      if (dests.length === 0) return null;
      return (
        <section id={id} className="section">
          <div className="wrap flex flex-col gap-12">
            <SectionHeading
              eyebrow={copy.destinations_eyebrow}
              title={copy.destinations_title}
              action={
                copy.destinations_button_label && (
                  <Link href="/destinations/" className="btn btn-ghost">
                    {copy.destinations_button_label}
                  </Link>
                )
              }
            />
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {dests.map((d) => (
                <DestinationCard key={d.slug} destination={d} bestPrefix={content.pages["destination-detail"].best_prefix} />
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "reasons":
      return (
        <section id={id} className="section surface-dark">
          <div className="wrap grid gap-12 lg:grid-cols-[4fr_7fr] lg:gap-28">
            <div className="flex flex-col gap-4">
              {copy.reasons_eyebrow && <span className="eyebrow">{copy.reasons_eyebrow}</span>}
              <h2 className="display-2">
                <Emph text={copy.reasons_title} />
              </h2>
            </div>
            <div className="grid gap-x-12 sm:grid-cols-2">
              {homepage.reasons.map((r, i) => (
                <div key={`${i}-${r.title}`} className="flex flex-col gap-2.5 border-t border-on-dark/20 pt-7 pb-9">
                  <h3 className="font-display text-2xl">{r.title}</h3>
                  <p className="font-light text-on-dark/80">{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "experiences":
      if (content.experiences.length === 0) return null;
      return (
        <section id={id} className="section">
          <div className="wrap flex flex-col gap-14">
            <SectionHeading eyebrow={copy.experiences_eyebrow} title={copy.experiences_title} />
            <div>
              {content.experiences.map((x) => (
                <div key={x.id ?? x.title} className="card-zoom grid items-center gap-5 border-t border-line py-7 md:grid-cols-[1fr_2fr_1fr_220px] md:gap-8">
                  <h3 className="display-3">{x.title}</h3>
                  <p className="font-light text-mute">{x.description}</p>
                  <span className="eyebrow">{x.season_label}</span>
                  <div className="aspect-[3/2] overflow-hidden">
                    {x.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={x.image_url} alt="" loading="lazy" className="size-full object-cover" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "testimonials": {
      const reviews = content.testimonials.filter((t) => t.show_on_home);
      if (reviews.length === 0) return null;
      return (
        <section id={id} className="section bg-stone">
          <div className="wrap flex flex-col gap-10">
            <SectionHeading eyebrow={copy.testimonials_eyebrow} title={copy.testimonials_title} />
            <ReviewCarousel reviews={reviews} />
          </div>
        </section>
      );
    }

    case "gallery": {
      const photos = content.gallery.filter((g) => g.show_on_home).slice(0, 7);
      if (photos.length === 0) return null;
      return (
        <section id={id} className="section">
          <div className="wrap flex flex-col gap-10">
            <SectionHeading
              eyebrow={copy.gallery_eyebrow}
              title={copy.gallery_title}
              action={
                copy.gallery_button_label && (
                  <Link href="/gallery/" className="btn btn-ghost">
                    {copy.gallery_button_label}
                  </Link>
                )
              }
            />
            <div className="grid auto-rows-[200px] grid-cols-2 gap-3 md:auto-rows-[240px] md:grid-cols-4">
              {photos.map((p, i) => (
                <div key={p.id ?? p.image_url} className={`card-zoom overflow-hidden bg-stone ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image_url} alt={p.caption} loading="lazy" className="size-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "faq": {
      const faqs = content.faqs.filter((f) => f.show_on_home);
      if (faqs.length === 0) return null;
      return (
        <section id={id} className="section border-t border-line">
          <div className="wrap grid gap-12 lg:grid-cols-[4fr_7fr] lg:gap-28">
            <div className="flex flex-col gap-4">
              {copy.faq_eyebrow && <span className="eyebrow">{copy.faq_eyebrow}</span>}
              <h2 className="display-2">
                <Emph text={copy.faq_title} />
              </h2>
              {copy.faq_text && <p className="font-light text-mute">{copy.faq_text}</p>}
            </div>
            <FaqList faqs={faqs} />
          </div>
        </section>
      );
    }

    case "inquiry":
      return (
        <section id="inquire" className="grid bg-cream lg:grid-cols-2">
          <div className="surface-dark relative min-h-[420px] overflow-hidden">
            {copy.inquiry_image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={copy.inquiry_image} alt={copy.inquiry_image_alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
            )}
            <div aria-hidden="true" className="absolute inset-0 bg-ink/35" />
            <div className="absolute right-8 bottom-12 left-5 flex flex-col gap-3.5 md:left-16">
              {copy.inquiry_caption && <span className="text-xs uppercase tracking-[0.24em]">{copy.inquiry_caption}</span>}
              <h2 className="display-2">
                <Emph text={copy.inquiry_title} />
              </h2>
            </div>
          </div>
          <div className="px-5 py-14 md:px-16 md:py-20">
            <span className="eyebrow mb-6 block">
              {copy.inquiry_eyebrow} · {settings.business_name}
            </span>
            <InquiryForm kind="quick" copy={content.pages.forms} />
          </div>
        </section>
      );

    default:
      return null;
  }
}

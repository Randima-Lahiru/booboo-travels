import { PageHero } from "@/components/site/PageHero";
import type { SiteContent } from "@/lib/types";

export function GalleryView({ content }: { content: SiteContent }) {
  const { gallery, settings } = content;
  const copy = content.pages.gallery;
  return (
    <>
      <PageHero image={copy.hero_image || null}
        video={copy.hero_video || null} imageAlt={copy.hero_image_alt} crumbs={[{ label: "Gallery" }]} title={copy.hero_title} text={copy.hero_text} />
      <section className="section">
        <div className="wrap flex flex-col gap-10">
          <div className="grid auto-rows-[200px] grid-cols-2 gap-3 md:auto-rows-[250px] md:grid-cols-4">
            {gallery.map((p, i) => (
              <figure key={p.id ?? p.image_url} className={`card-zoom relative overflow-hidden bg-stone ${i % 6 === 0 ? "md:col-span-2" : ""} ${i % 4 === 1 ? "row-span-2" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image_url} alt={p.caption} loading="lazy" className="size-full object-cover" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent px-4 pt-7 pb-3 text-[13px] text-on-dark">
                  {[p.caption, p.place].filter(Boolean).join(" · ")}
                  {p.credit && (
                    <span className="block opacity-70">
                      {copy.credit_prefix} {p.credit}
                    </span>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
          {settings.facebook_url && copy.facebook_button_label && (
            <a href={settings.facebook_url} className="btn btn-ghost self-start">
              {copy.facebook_button_label}
            </a>
          )}
        </div>
      </section>
    </>
  );
}

import { InquiryForm } from "@/components/site/InquiryForm";
import { PageHero } from "@/components/site/PageHero";
import type { SiteContent } from "@/lib/types";

export function CustomTourView({ content }: { content: SiteContent }) {
  const copy = content.pages["custom-tour"];
  return (
    <>
      <PageHero
        image={copy.hero_image || null}
        video={copy.hero_video || null}
        imageAlt={copy.hero_image_alt}
        crumbs={[{ label: "Custom tour" }]}
        title={copy.hero_title}
        text={copy.hero_text}
        minHeight="min-h-[440px] md:min-h-[480px]"
      />
      <section className="section">
        <div className="wrap">
          <InquiryForm kind="custom" copy={content.pages.forms} submitLabel={copy.submit_label} messagePlaceholder={copy.message_placeholder} />
        </div>
      </section>
    </>
  );
}

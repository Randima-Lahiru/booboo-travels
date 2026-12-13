import { Emph } from "@/components/site/Emph";
import { FaqList } from "@/components/site/FaqList";
import { InquiryForm } from "@/components/site/InquiryForm";
import { PageHero } from "@/components/site/PageHero";
import { whatsappLink } from "@/lib/format";
import type { SiteContent } from "@/lib/types";

export function ContactView({ content }: { content: SiteContent }) {
  const { settings, faqs } = content;
  const copy = content.pages.contact;
  const wa = whatsappLink(settings.whatsapp);
  const channels = [
    { label: copy.whatsapp_label, value: settings.whatsapp, href: wa || undefined },
    { label: copy.email_label, value: settings.email, href: settings.email ? `mailto:${settings.email}` : undefined },
    { label: copy.phone_label, value: settings.phone, href: settings.phone ? `tel:${settings.phone.replace(/\s/g, "")}` : undefined },
    { label: copy.facebook_label, value: settings.facebook_url ? settings.business_name : "", href: settings.facebook_url || undefined },
  ].filter((c) => c.value && c.label);
  const contactFaqs = faqs.filter((f) => f.show_on_contact);

  return (
    <>
      <PageHero
        image={copy.hero_image || null}
        video={copy.hero_video || null}
        imageAlt={copy.hero_image_alt}
        crumbs={[{ label: "Contact" }]}
        title={copy.hero_title}
        text={copy.hero_text}
        minHeight="min-h-[440px] md:min-h-[500px]"
      />

      <section className="border-b border-line">
        <div className="wrap grid gap-8 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map((c) => (
            <div key={c.label} className="flex flex-col gap-2 border-l border-rule pl-5">
              <span className="eyebrow">{c.label}</span>
              <span className="font-display text-2xl break-words text-heading select-all">{c.value}</span>
              {c.href && copy.open_label && (
                <a href={c.href} className="link-underline self-start text-gold-text">
                  {copy.open_label}
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-[7fr_5fr]">
          <div className="flex flex-col gap-7">
            {copy.form_eyebrow && <span className="eyebrow">{copy.form_eyebrow}</span>}
            <h2 className="display-2">
              <Emph text={copy.form_title} />
            </h2>
            <InquiryForm kind="contact" copy={content.pages.forms} withInterests={false} submitLabel={copy.submit_label} messagePlaceholder={copy.message_placeholder} />
          </div>
          <dl className="self-start">
            {[
              [copy.based_label, settings.address],
              [copy.hours_label, settings.reply_hours],
              [copy.languages_label, settings.languages],
            ]
              .filter(([k]) => k)
              .map(([k, v]) => (
                <div key={k} className="grid grid-cols-[130px_1fr] gap-4 border-t border-line py-3.5">
                  <dt className="eyebrow text-[11px]">{k}</dt>
                  <dd className="font-light">{v || "—"}</dd>
                </div>
              ))}
          </dl>
        </div>
      </section>

      {contactFaqs.length > 0 && (
        <section className="section bg-sand">
          <div className="wrap grid gap-12 lg:grid-cols-[4fr_7fr]">
            <h2 className="display-2">
              <Emph text={copy.faq_title} />
            </h2>
            <FaqList faqs={contactFaqs} />
          </div>
        </section>
      )}
    </>
  );
}

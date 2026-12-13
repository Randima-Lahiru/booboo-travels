import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import type { SiteContent } from "@/lib/types";

/** Header, footer and WhatsApp button around every public page. */
export function SiteFrame({ content, currentPath, children }: { content: SiteContent; currentPath?: string; children: React.ReactNode }) {
  const { settings } = content;
  const layout = content.pages.layout;
  return (
    <>
      <SiteHeader businessName={settings.business_name} logoUrl={settings.logo_url} copy={layout} currentPath={currentPath} />
      <main>{children}</main>
      <SiteFooter settings={settings} copy={layout} />
      <WhatsAppButton
        number={settings.whatsapp}
        businessName={settings.business_name}
        status={layout.whatsapp_status}
        greeting={layout.whatsapp_greeting}
        buttonLabel={layout.whatsapp_button_label}
        message={layout.whatsapp_prefill}
      />
    </>
  );
}

/** Labels for tour cards, from the Tours page copy. */
export function tourCardLabels(content: SiteContent) {
  const t = content.pages.tours;
  return { from: t.card_from_label, perPerson: t.card_per_person, view: t.card_view_label };
}

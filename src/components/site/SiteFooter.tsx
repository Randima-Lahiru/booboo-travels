import Link from "next/link";
import type { Pages } from "@/lib/pages";
import type { SiteSettings } from "@/lib/types";

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return href.startsWith("/") ? <Link href={href}>{children}</Link> : <a href={href}>{children}</a>;
}

export function SiteFooter({ settings, copy }: { settings: SiteSettings; copy: Pages["layout"] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="surface-dark">
      <div className="wrap flex flex-col gap-14 pt-20 pb-9 text-on-dark/80">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-4">
            <span className="flex items-center gap-3.5">
              {settings.logo_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={settings.logo_url} alt={`${settings.business_name} logo`} width={72} height={72} className="size-[72px] rounded-full" />
              )}
              <span className="font-display text-[28px] text-heading-on-dark">{settings.business_name}</span>
            </span>
            <p className="text-[15px] font-light">
              {settings.tagline}
              {settings.founded_year ? `. Since ${settings.founded_year}.` : ""}
            </p>
          </div>
          <nav aria-label="Explore" className="flex flex-col gap-2.5 text-[15px]">
            <span className="eyebrow text-[11px]">{copy.footer_explore_heading}</span>
            {copy.footer_explore_links.map((l) => (
              <FooterLink key={l.href + l.label} href={l.href}>
                {l.label}
              </FooterLink>
            ))}
          </nav>
          <nav aria-label="Company" className="flex flex-col gap-2.5 text-[15px]">
            <span className="eyebrow text-[11px]">{copy.footer_company_heading || settings.business_name}</span>
            {copy.footer_company_links.map((l) => (
              <FooterLink key={l.href + l.label} href={l.href}>
                {l.label}
              </FooterLink>
            ))}
            {settings.facebook_url && <a href={settings.facebook_url}>Facebook</a>}
          </nav>
          <div className="flex flex-col gap-2.5 text-[15px]">
            <span className="eyebrow text-[11px]">{copy.footer_contact_heading}</span>
            {settings.whatsapp && <span>WhatsApp {settings.whatsapp}</span>}
            {settings.email && <span className="break-all">{settings.email}</span>}
            {settings.address && <span>{settings.address}</span>}
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-on-dark/15 pt-6 text-[13px] opacity-70">
          <span>
            © {year} {settings.business_name}
          </span>
          {copy.footer_credit && <span>{copy.footer_credit}</span>}
        </div>
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isActive } from "@/lib/nav";
import type { Pages } from "@/lib/pages";

type Props = {
  businessName: string;
  logoUrl: string | null;
  copy: Pages["layout"];
  /** Overrides the router path (admin preview). */
  currentPath?: string;
};

/** Transparent header that sits over each page's dark photo hero. */
export function SiteHeader({ businessName, logoUrl, copy, currentPath }: Props) {
  const routerPath = usePathname();
  const pathname = currentPath ?? routerPath;
  const [open, setOpen] = useState(false);
  const nav = copy.nav.filter((n) => n.visible && n.label && n.href);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="absolute inset-x-0 top-0 z-20 text-on-dark">
      <div className="wrap flex items-center justify-between gap-6 py-6">
        <Link href="/" className="flex items-center gap-3.5" aria-label={`${businessName} home`}>
          {logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="" width={60} height={60} className="size-12 rounded-full shadow-lg md:size-[60px]" />
          )}
          <span className="flex flex-col gap-1 leading-none">
            <span className="font-display text-2xl tracking-wide">{businessName}</span>
            {copy.brand_subtitle && <span className="text-[10px] uppercase tracking-[0.38em] opacity-85">{copy.brand_subtitle}</span>}
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {nav.map((item) => {
            const active = isActive(item.href, pathname);
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`border-b py-2 text-[13px] uppercase tracking-[0.12em] transition-colors ${active ? "border-current" : "border-transparent hover:border-current"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {copy.header_cta_label && (
          <Link href="/custom-tour/" className="btn btn-light hidden lg:inline-flex">
            {copy.header_cta_label}
          </Link>
        )}

        <button
          type="button"
          className="flex size-12 items-center justify-center border border-on-dark/60 lg:hidden"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M3 7h18M3 12h18M3 17h18" />
          </svg>
        </button>
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="surface-dark fixed inset-0 z-50 flex flex-col px-6 pt-6 pb-10">
          <div className="flex items-center justify-between">
            <span className="font-display text-2xl">{businessName}</span>
            <button type="button" className="flex size-12 items-center justify-center border border-on-dark/60" aria-label="Close menu" onClick={() => setOpen(false)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-10 flex flex-col gap-1.5">
            {nav.map((item) => (
              <Link key={item.href + item.label} href={item.href} onClick={() => setOpen(false)} className="border-b border-on-dark/15 py-2 font-display text-3xl">
                {item.label}
              </Link>
            ))}
          </nav>
          {copy.header_cta_label && (
            <Link href="/custom-tour/" onClick={() => setOpen(false)} className="btn btn-light mt-auto">
              {copy.header_cta_label}
            </Link>
          )}
        </div>
      )}
    </header>
  );
}

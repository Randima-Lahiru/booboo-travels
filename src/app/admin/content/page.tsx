"use client";

import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { previewHref } from "@/components/admin/SectionEditor";
import { PAGE_SCHEMAS } from "@/lib/admin/pageSchemas";

type Card = { title: string; description: string; href: string; preview?: string };

const page = (key: string): Card => {
  const p = PAGE_SCHEMAS.find((s) => s.key === key)!;
  return { title: p.title, description: p.description, href: `/admin/pages/${p.key}/`, preview: p.path };
};

const GROUPS: { title: string; description: string; cards: Card[] }[] = [
  {
    title: "Pages",
    description: "Text, photos and section headings on each page of the website.",
    cards: [
      { title: "Homepage", description: "Banner, figures, guide, every homepage section, and their order.", href: "/admin/homepage/", preview: "/" },
      page("about"),
      page("tours"),
      page("tour-detail"),
      page("destinations"),
      page("destination-detail"),
      page("custom-tour"),
      page("gallery"),
      page("contact"),
    ],
  },
  {
    title: "On every page",
    description: "Shared parts of the site.",
    cards: [
      page("layout"),
      page("forms"),
      { title: "Theme & colours", description: "Font colours, background and brand colours, and fonts.", href: "/admin/theme/", preview: "/" },
      { title: "Settings", description: "Business name, logo, contact details, SEO and inquiry emails.", href: "/admin/settings/", preview: "/contact/" },
    ],
  },
  {
    title: "Content lists",
    description: "Items you can add, edit, reorder and delete.",
    cards: [
      { title: "Tours", description: "Tour packages and their itineraries, prices and photos.", href: "/admin/tours/", preview: "/tours/" },
      { title: "Destinations", description: "Places, with facts, things to do, and travel times.", href: "/admin/destinations/", preview: "/destinations/" },
      { title: "Experiences", description: "The “Only in Sri Lanka” list on the homepage.", href: "/admin/experiences/", preview: "/#home-experiences" },
      { title: "Reviews", description: "Guest reviews in the homepage carousel.", href: "/admin/reviews/", preview: "/#home-testimonials" },
      { title: "FAQs", description: "Questions on the homepage and Contact page.", href: "/admin/faqs/", preview: "/#home-faq" },
      { title: "Gallery", description: "Photos on the Gallery page, homepage and About page.", href: "/admin/gallery/", preview: "/gallery/" },
      { title: "Media library", description: "Upload, browse and delete photos.", href: "/admin/media/" },
    ],
  },
];

export default function AdminContentPage() {
  return (
    <AdminShell title="Website sections">
      <p className="max-w-3xl text-sm text-mute">
        Everything on the public website is edited here. Save your changes, check them with <strong>Preview</strong>, then press <strong>Publish changes</strong> to put them live (the website rebuilds in about 1–2 minutes).
      </p>
      {GROUPS.map((g) => (
        <section key={g.title} aria-labelledby={`grp-${g.title}`} className="flex flex-col gap-3">
          <div>
            <h2 id={`grp-${g.title}`} className="font-display text-2xl">
              {g.title}
            </h2>
            <p className="text-sm text-mute">{g.description}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {g.cards.map((c) => (
              <li key={c.href} className="a-card flex flex-col gap-3 p-4.5">
                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-semibold">{c.title}</h3>
                  <p className="text-sm text-mute">{c.description}</p>
                </div>
                <div className="mt-auto flex gap-2">
                  <Link href={c.href} className="a-btn a-btn-primary">
                    Edit
                  </Link>
                  {c.preview && (
                    <a href={previewHref(c.preview.split("#")[0], c.preview.split("#")[1])} target="_blank" rel="noopener" className="a-btn">
                      Preview ↗
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </AdminShell>
  );
}

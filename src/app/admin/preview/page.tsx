"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { ThemeStyle } from "@/components/site/ThemeStyle";
import { AboutView } from "@/components/views/AboutView";
import { ContactView } from "@/components/views/ContactView";
import { CustomTourView } from "@/components/views/CustomTourView";
import { DestinationView } from "@/components/views/DestinationView";
import { DestinationsView } from "@/components/views/DestinationsView";
import { GalleryView } from "@/components/views/GalleryView";
import { HomeView } from "@/components/views/HomeView";
import { SiteFrame } from "@/components/views/SiteFrame";
import { TourView } from "@/components/views/TourView";
import { ToursView } from "@/components/views/ToursView";
import { useAdminSession } from "@/lib/admin/useAdminSession";
import { STATIC_PAGES } from "@/lib/nav";
import { fetchSiteContent } from "@/lib/site-data";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import type { SiteContent } from "@/lib/types";

/**
 * Renders the public pages from what is saved in the database right now,
 * with the saved theme, so the admin can check changes before publishing.
 * Uses the same view components as the real site.
 */
export default function PreviewPage() {
  return (
    <Suspense fallback={<p className="p-10 text-mute">Loading preview…</p>}>
      <Preview />
    </Suspense>
  );
}

const PAGE_NAMES: Record<string, string> = {
  "/": "Homepage",
  "/about/": "About",
  "/tours/": "Tours",
  "/destinations/": "Destinations",
  "/custom-tour/": "Custom tour",
  "/gallery/": "Gallery",
  "/contact/": "Contact",
};

function normalize(path: string) {
  const p = path.split("#")[0].split("?")[0] || "/";
  return p.endsWith("/") ? p : `${p}/`;
}

function Preview() {
  const session = useAdminSession();
  const router = useRouter();
  const params = useSearchParams();
  const [path, setPath] = useState(() => normalize(params.get("path") ?? "/"));
  const [drafts, setDrafts] = useState(false);
  const [content, setContent] = useState<SiteContent | null>(null);
  const [error, setError] = useState("");
  const [loadedAt, setLoadedAt] = useState<Date | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (session.status === "signed-out") router.replace("/admin/login/");
  }, [session.status, router]);

  useEffect(() => {
    if (session.status !== "admin") return;
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    let cancelled = false;
    fetchSiteContent(supabase, { includeDrafts: drafts })
      .then((c) => {
        if (cancelled) return;
        setContent(c);
        setLoadedAt(new Date());
        setError("");
      })
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      cancelled = true;
    };
  }, [session.status, drafts, reloadKey]);

  // Scroll to the section named in the address (#home-tours) once the page is drawn.
  useEffect(() => {
    if (!content) return;
    const id = window.location.hash.slice(1);
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
  }, [content]);

  const go = useCallback(
    (href: string) => {
      const next = normalize(href);
      setPath(next);
      const hash = href.includes("#") ? `#${href.split("#")[1]}` : "";
      router.replace(`/admin/preview/?path=${encodeURIComponent(next)}${hash}`, { scroll: false });
      if (hash) requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
      else window.scrollTo(0, 0);
    },
    [router],
  );

  if (session.status === "loading" || session.status === "signed-out") return <p className="p-10 text-mute">Checking your session…</p>;
  if (session.status !== "admin") return <p className="p-10 text-mute">Only admins can preview. <Link href="/admin/">Back to the admin</Link></p>;

  const view = content ? resolve(content, path) : null;
  const livePath = path.replace(/\/_first\/$/, "/");

  const options = content
    ? [
        ...STATIC_PAGES.map((p) => ({ value: p, label: PAGE_NAMES[p] ?? p })),
        ...content.tours.map((t) => ({ value: `/tours/${t.slug}/`, label: `Tour: ${t.title}${t.is_published ? "" : " (draft)"}` })),
        ...content.destinations.map((d) => ({ value: `/destinations/${d.slug}/`, label: `Destination: ${d.name}${d.is_published ? "" : " (draft)"}` })),
      ]
    : [];
  const selectValue = view?.path ?? path;

  return (
    <div className="min-h-dvh">
      <div className="sticky top-0 z-[60] flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#2c5a5e] bg-[#082a2e] px-4 py-2.5 text-sm text-white">
        <span className="rounded bg-gold px-2 py-0.5 text-xs font-semibold tracking-wide text-ink uppercase">Preview</span>
        <label className="flex items-center gap-2">
          <span className="sr-only">Page</span>
          <select className="min-h-11 max-w-[60vw] rounded-md border border-white/30 bg-[#0d3b40] px-2 text-white" value={selectValue} onChange={(e) => go(e.target.value)}>
            {!options.some((o) => o.value === selectValue) && <option value={selectValue}>{selectValue}</option>}
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-2">
          <input type="checkbox" className="size-4" checked={drafts} onChange={(e) => setDrafts(e.target.checked)} />
          Include drafts
        </label>
        <button type="button" className="min-h-11 rounded-md border border-white/30 px-3 hover:bg-white/10" onClick={() => setReloadKey((k) => k + 1)}>
          Reload
        </button>
        <span className="text-xs text-white/70">{loadedAt ? `Saved content as of ${loadedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}. Visitors see it after you Publish.` : "Loading…"}</span>
        <span className="ml-auto flex gap-2">
          <a href={livePath} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-md border border-white/30 px-3 hover:bg-white/10">
            Live page ↗
          </a>
          <Link href="/admin/" className="inline-flex min-h-11 items-center rounded-md bg-white px-3 font-medium text-ink">
            Back to admin
          </Link>
        </span>
      </div>

      {error && <p className="m-6 rounded-md bg-[#fbe3de] p-4 text-sm text-[#9a3423]">Could not load the content: {error}</p>}

      {content && (
        <>
          <ThemeStyle theme={content.theme} selector=".site-preview" />
          <div
            className="site-preview site-scope"
            onClickCapture={(e) => {
              const a = (e.target as HTMLElement).closest("a");
              const href = a?.getAttribute("href");
              if (!a || !href || a.target === "_blank") return;
              if (href.startsWith("/") && !href.startsWith("/admin")) {
                // Stay inside the preview instead of opening the published page.
                e.preventDefault();
                e.stopPropagation();
                go(href);
              }
            }}
            onSubmitCapture={(e) => {
              e.preventDefault();
              e.stopPropagation();
              alert("Forms don't send anything in the preview.");
            }}
          >
            <SiteFrame content={content} currentPath={view?.path ?? path}>
              {view ? (
                view.node
              ) : (
                <div className="wrap flex min-h-[60vh] flex-col items-start justify-center gap-4 pt-40 pb-20">
                  <h1 className="display-2">Page not found</h1>
                  <p className="text-mute">“{path}” is not a page on the website{drafts ? "" : ", or it is a draft (tick “Include drafts”)"}.</p>
                </div>
              )}
            </SiteFrame>
          </div>
        </>
      )}
    </div>
  );
}

function resolve(content: SiteContent, path: string): { path: string; node: React.ReactNode } | null {
  switch (path) {
    case "/":
      return { path, node: <HomeView content={content} /> };
    case "/about/":
      return { path, node: <AboutView content={content} /> };
    case "/tours/":
      return { path, node: <ToursView content={content} /> };
    case "/destinations/":
      return { path, node: <DestinationsView content={content} /> };
    case "/custom-tour/":
      return { path, node: <CustomTourView content={content} /> };
    case "/gallery/":
      return { path, node: <GalleryView content={content} /> };
    case "/contact/":
      return { path, node: <ContactView content={content} /> };
  }
  const tour = path.match(/^\/tours\/([^/]+)\/$/);
  if (tour) {
    const t = tour[1] === "_first" ? content.tours[0] : content.tours.find((x) => x.slug === tour[1]);
    return t ? { path: `/tours/${t.slug}/`, node: <TourView content={content} tour={t} /> } : null;
  }
  const dest = path.match(/^\/destinations\/([^/]+)\/$/);
  if (dest) {
    const d = dest[1] === "_first" ? content.destinations[0] : content.destinations.find((x) => x.slug === dest[1]);
    return d ? { path: `/destinations/${d.slug}/`, node: <DestinationView content={content} destination={d} /> } : null;
  }
  return null;
}

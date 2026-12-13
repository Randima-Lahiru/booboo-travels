"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAdminSession } from "@/lib/admin/useAdminSession";
import { getBrowserSupabase } from "@/lib/supabase/browser";

type NavItem = { label: string; href: string; match?: (path: string) => boolean };

const NAV: { group?: string; items: NavItem[] }[] = [
  {
    items: [
      { label: "Dashboard & inquiries", href: "/admin/", match: (p) => p === "/admin/" || p === "/admin" },
      { label: "All website sections", href: "/admin/content/", match: (p) => p.startsWith("/admin/content") || (p.startsWith("/admin/pages/") && !p.startsWith("/admin/pages/layout")) },
    ],
  },
  {
    group: "Pages",
    items: [
      { label: "Homepage", href: "/admin/homepage/" },
      { label: "Header, menu & footer", href: "/admin/pages/layout/" },
    ],
  },
  {
    group: "Content",
    items: [
      { label: "Tours", href: "/admin/tours/" },
      { label: "Destinations", href: "/admin/destinations/" },
      { label: "Experiences", href: "/admin/experiences/" },
      { label: "Reviews", href: "/admin/reviews/" },
      { label: "FAQs", href: "/admin/faqs/" },
      { label: "Gallery", href: "/admin/gallery/" },
      { label: "Media library", href: "/admin/media/" },
    ],
  },
  {
    group: "Design & settings",
    items: [
      { label: "Theme & colours", href: "/admin/theme/" },
      { label: "Settings", href: "/admin/settings/" },
    ],
  },
];

const isCurrent = (n: NavItem, pathname: string) => (n.match ? n.match(pathname) : pathname.startsWith(n.href.replace(/\/$/, "")));

type PublishState = "idle" | "working" | "done" | "error";

/**
 * Wraps every signed-in admin screen: checks access, draws the sidebar and
 * the Publish button. Unauthenticated users are sent to /admin/login/.
 */
export function AdminShell({ title, children }: { title: string; children: React.ReactNode }) {
  const state = useAdminSession();
  const router = useRouter();
  const pathname = usePathname();
  const [publish, setPublish] = useState<PublishState>("idle");
  const [publishMsg, setPublishMsg] = useState("");

  useEffect(() => {
    if (state.status === "signed-out") router.replace("/admin/login/");
  }, [state.status, router]);

  async function onPublish() {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setPublish("working");
    setPublishMsg("Starting a rebuild of the public site…");
    const { data, error } = await supabase.functions.invoke("publish-site", { body: {} });
    if (error) {
      setPublish("error");
      setPublishMsg("Publishing failed. Check the publish-site function and the Cloudflare deploy hook.");
      return;
    }
    setPublish("done");
    setPublishMsg(
      (data as { skipped?: boolean } | null)?.skipped
        ? "A rebuild already started less than a minute ago; it will include changes saved before it began. Publish again in a minute if you saved after that."
        : "Rebuild started. The live site updates in about 1–2 minutes.",
    );
    window.dispatchEvent(new Event("admin:published"));
  }

  async function onSignOut() {
    await getBrowserSupabase()?.auth.signOut();
    router.replace("/admin/login/");
  }

  if (state.status === "loading" || state.status === "signed-out") {
    return <p className="p-10 text-mute">Checking your session…</p>;
  }
  if (state.status === "unconfigured") {
    return (
      <div className="mx-auto max-w-xl p-10">
        <h1 className="font-display text-3xl">Supabase is not connected</h1>
        <p className="mt-3 text-mute">Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local (see README), then restart the dev server.</p>
      </div>
    );
  }
  if (state.status === "not-admin") {
    return (
      <div className="mx-auto max-w-xl p-10">
        <h1 className="font-display text-3xl">No admin access</h1>
        <p className="mt-3 text-mute">{state.session.user.email} is signed in but is not on the admin list. Ask the site owner to add you (see README → Add an admin).</p>
        <button type="button" onClick={onSignOut} className="btn btn-ghost mt-6">
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-wrap">
      <aside className="flex w-full flex-col gap-1.5 bg-ink px-3.5 py-6 text-porcelain lg:w-62" aria-label="Admin navigation">
        <Link href="/admin/" className="flex items-center gap-3 px-2 pb-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/booboo-badge.png" alt="" width={44} height={44} className="size-11 rounded-full" />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg">BooBoo Travels</span>
            <span className="text-xs opacity-70">Website admin</span>
          </span>
        </Link>
        <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {NAV.map((g, gi) => (
            <div key={gi} className="flex flex-row gap-1 lg:flex-col">
              {g.group && <span className="hidden px-3 pt-4 pb-1 text-[11px] tracking-[0.16em] text-porcelain/55 uppercase lg:block">{g.group}</span>}
              {g.items.map((n) => {
                const active = isCurrent(n, pathname);
                return (
                  <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center rounded-md px-3 text-[15px] whitespace-nowrap ${active ? "bg-gold-on-dark/15 text-gold-on-dark" : "text-porcelain/80 hover:bg-porcelain/10"}`}>
                    {n.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="mt-auto hidden flex-col gap-1 border-t border-porcelain/15 pt-3.5 lg:flex">
          <a href="/admin/preview/?path=%2F" target="_blank" rel="noopener" className="rounded-md px-3 py-2.5 text-porcelain/80 hover:bg-porcelain/10">
            Preview saved changes ↗
          </a>
          <a href="/" target="_blank" rel="noopener" className="rounded-md px-3 py-2.5 text-porcelain/80 hover:bg-porcelain/10">
            View live website ↗
          </a>
          <button type="button" onClick={onSignOut} className="rounded-md px-3 py-2.5 text-left text-porcelain/80 hover:bg-porcelain/10">
            Sign out
          </button>
          <span className="px-3 pt-2 text-xs break-all opacity-60">{state.session.user.email}</span>
        </div>
      </aside>

      <div className="flex min-w-0 flex-[999_1_560px] flex-col">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-white px-5 py-5 lg:px-8">
          <h1 className="font-display text-3xl">{title}</h1>
          <div className="flex flex-wrap items-center gap-3.5">
            <span role="status" className="text-[13px] text-mute">
              {publishMsg}
            </span>
            <button type="button" onClick={onPublish} disabled={publish === "working"} className="a-btn a-btn-gold" title="Rebuild the public website from the saved content">
              {publish === "working" ? "Publishing…" : "Publish changes"}
            </button>
          </div>
        </div>
        <div className="flex flex-col gap-6 px-5 py-7 lg:px-8">{children}</div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/browser";

const TABLES: { table: string; label: string; href: string }[] = [
  { table: "homepage", label: "Homepage", href: "/admin/homepage/" },
  { table: "page_content", label: "Page text", href: "/admin/content/" },
  { table: "theme", label: "Theme & colours", href: "/admin/theme/" },
  { table: "site_settings", label: "Settings", href: "/admin/settings/" },
  { table: "tours", label: "Tours", href: "/admin/tours/" },
  { table: "destinations", label: "Destinations", href: "/admin/destinations/" },
  { table: "experiences", label: "Experiences", href: "/admin/experiences/" },
  { table: "testimonials", label: "Reviews", href: "/admin/reviews/" },
  { table: "faqs", label: "FAQs", href: "/admin/faqs/" },
  { table: "gallery_photos", label: "Gallery", href: "/admin/gallery/" },
];

type Changed = { label: string; href: string; count: number };

/**
 * What has been saved since the last Publish, so the admin knows whether the
 * live site is up to date. Deletions don't leave a trace, so they aren't listed.
 */
export function PublishStatus() {
  const [lastPublish, setLastPublish] = useState<string | null | undefined>(undefined);
  const [changed, setChanged] = useState<Changed[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const { data: log, error: logErr } = await supabase.from("publish_log").select("created_at").eq("status", "requested").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (logErr) {
      setError(logErr.message);
      return;
    }
    const since = (log?.created_at as string | undefined) ?? null;
    setLastPublish(since);
    const counts = await Promise.all(
      TABLES.map(async (t) => {
        let q = supabase.from(t.table).select("updated_at", { count: "exact", head: true });
        if (since) q = q.gt("updated_at", since);
        const { count, error: err } = await q;
        return { ...t, count: err ? 0 : (count ?? 0) };
      }),
    );
    setChanged(counts.filter((c) => c.count > 0));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load
    load();
    const onPublished = () => setTimeout(load, 1500);
    window.addEventListener("admin:published", onPublished);
    return () => window.removeEventListener("admin:published", onPublished);
  }, [load]);

  if (error) return null;
  if (lastPublish === undefined) return <div className="a-card p-5 text-sm text-mute">Checking for unpublished changes…</div>;

  const when = lastPublish ? new Date(lastPublish).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : null;
  const upToDate = lastPublish && changed.length === 0;

  return (
    <section aria-labelledby="publish-status" className={`a-card flex flex-col gap-3 p-5 ${upToDate ? "" : "border-[#f1d39a] bg-[#fffaf0]"}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="publish-status" className="font-display text-2xl">
          {upToDate ? "The live website is up to date" : "Saved changes waiting to be published"}
        </h2>
        <span className="text-[13px] text-mute">{when ? `Last published ${when}` : "Not published from the admin yet"}</span>
      </div>
      {!upToDate && (
        <>
          {changed.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {changed.map((c) => (
                <li key={c.label}>
                  <Link href={c.href} className="a-btn">
                    {c.label}
                    {c.count > 1 && <span className="text-mute">· {c.count} items</span>}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-mute">Nothing has been changed yet.</p>
          )}
          <p className="text-[13px] text-mute">
            Check them with{" "}
            <a href="/admin/preview/?path=%2F" target="_blank" rel="noopener" className="underline">
              Preview
            </a>
            , then press <strong>Publish changes</strong> (top right). Deleted items are not listed here but are removed at the next Publish.
          </p>
        </>
      )}
    </section>
  );
}

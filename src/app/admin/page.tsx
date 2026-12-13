"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { PublishStatus } from "@/components/admin/PublishStatus";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import type { Inquiry, InquiryStatus } from "@/lib/types";

const STATUSES: InquiryStatus[] = ["new", "replied", "booked", "closed"];
const STATUS_STYLE: Record<InquiryStatus, string> = {
  new: "bg-[#fbe3de] text-[#9a3423]",
  replied: "bg-[#e1edef] text-ink-2",
  booked: "bg-[#dff0e6] text-[#1f6b45]",
  closed: "bg-[#eceae4] text-mute",
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function AdminDashboardPage() {
  return (
    <AdminShell title="Dashboard">
      <PublishStatus />
      <Inbox />
    </AdminShell>
  );
}

function Inbox() {
  const [rows, setRows] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<InquiryStatus | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState("");

  const load = useCallback(async () => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const { data, error: err } = await supabase.from("inquiries").select("*").order("created_at", { ascending: false }).limit(200);
    if (err) setError(err.message);
    else setRows((data ?? []) as Inquiry[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load
    load();
  }, [load]);

  const shown = useMemo(() => (filter === "all" ? rows : rows.filter((r) => r.status === filter)), [rows, filter]);
  const selected = rows.find((r) => r.id === selectedId) ?? shown[0];
  const newCount = rows.filter((r) => r.status === "new").length;

  async function update(id: string, patch: Partial<Pick<Inquiry, "status" | "admin_note">>) {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const { error: err } = await supabase.from("inquiries").update(patch).eq("id", id);
    if (err) {
      setSaved(`Couldn't save: ${err.message}`);
      return;
    }
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    setSaved("Saved");
  }

  function select(r: Inquiry) {
    setSelectedId(r.id);
    setNote(r.admin_note ?? "");
    setSaved("");
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["New inquiries", newCount, "Waiting for a reply"],
          ["All inquiries", rows.length, "Last 200"],
          ["Booked", rows.filter((r) => r.status === "booked").length, "From website inquiries"],
          ["Replied", rows.filter((r) => r.status === "replied").length, "In conversation"],
        ].map(([label, value, note]) => (
          <div key={label} className="rounded-[10px] border border-line bg-white px-5 py-4.5">
            <span className="text-[13px] text-mute">{label}</span>
            <div className="font-display text-4xl tabular-nums">{value}</div>
            <span className="text-[13px] text-mute">{note}</span>
          </div>
        ))}
      </div>

      {error && <p className="rounded-md bg-[#fbe3de] p-3.5 text-sm text-[#9a3423]">Could not load inquiries: {error}</p>}

      <div className="grid items-start gap-5 xl:grid-cols-[7fr_5fr]">
        <section aria-label="Inquiries" className="overflow-hidden rounded-[10px] border border-line bg-white">
          <div role="tablist" aria-label="Status" className="flex flex-wrap gap-5 px-4.5 pt-3">
            {(["all", ...STATUSES] as const).map((s) => (
              <button key={s} type="button" role="tab" aria-selected={filter === s} onClick={() => setFilter(s)} className={`min-h-11 border-b-2 text-sm ${filter === s ? "border-ink font-medium" : "border-transparent text-mute"}`}>
                {cap(s)} <span className="text-xs text-mute">{s === "all" ? rows.length : rows.filter((r) => r.status === s).length}</span>
              </button>
            ))}
          </div>
          {loading ? (
            <p className="border-t border-line p-5 text-mute">Loading…</p>
          ) : shown.length === 0 ? (
            <p className="border-t border-line p-5 text-mute">No inquiries yet. They appear here as soon as someone sends a form on the website.</p>
          ) : (
            <ul>
              {shown.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => select(r)} aria-pressed={selected?.id === r.id} className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3.5 border-t border-line px-4.5 py-3.5 text-left text-sm md:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_auto] ${selected?.id === r.id ? "bg-[#f1ede5] shadow-[inset_3px_0_0_var(--color-ink)]" : "hover:bg-[#faf9f6]"}`}>
                    <span className="flex min-w-0 flex-col">
                      <strong className="truncate font-semibold">{r.name}</strong>
                      <span className="text-[13px] text-mute">{new Date(r.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                    </span>
                    <span className="hidden min-w-0 truncate md:block">{r.tour_slug ?? cap(r.kind)}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[r.status]}`}>{cap(r.status)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {selected && (
          <section aria-label="Inquiry details" className="flex flex-col gap-4.5 rounded-[10px] border border-line bg-white p-5.5">
            <div>
              <h2 className="font-display text-2xl">{selected.name}</h2>
              <span className="text-[13px] text-mute">
                {cap(selected.kind)} inquiry · {selected.source_page ?? "website"}
              </span>
            </div>
            <dl className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-2 text-sm">
              {(
                [
                  ["Email", selected.email],
                  ["Phone", selected.phone],
                  ["Country", selected.country],
                  ["Tour", selected.tour_slug],
                  ["Arrival", selected.arrival_date],
                  ["Length", selected.dates_note ?? (selected.nights ? `${selected.nights} nights` : null)],
                  ["Travellers", selected.adults != null ? `${selected.adults} adults${selected.children ? `, ${selected.children} children` : ""}` : null],
                  ["Interests", selected.interests?.join(", ")],
                  ["Budget", selected.budget_usd ? `US$${selected.budget_usd.toLocaleString("en-US")} pp` : null],
                ] as const
              )
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-mute">{k}</dt>
                    <dd className="break-words select-all">{v}</dd>
                  </div>
                ))}
            </dl>
            {selected.message && <blockquote className="rounded-lg bg-porcelain px-4 py-3.5 text-[15px] whitespace-pre-line">{selected.message}</blockquote>}
            <div className="flex flex-wrap gap-2.5">
              <a href={`mailto:${selected.email}`} className="inline-flex min-h-10 items-center rounded-md border border-[#cfc9bc] px-4 text-sm">
                Reply by email
              </a>
            </div>
            <label className="flex flex-col gap-1.5 text-[13px] font-medium">
              Status
              <select value={selected.status} onChange={(e) => update(selected.id, { status: e.target.value as InquiryStatus })} className="min-h-10 rounded-md border border-[#cfc9bc] bg-white px-3 text-[15px]">
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {cap(s)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] font-medium">
              Private note (only admins see this)
              <textarea value={note} onChange={(e) => setNote(e.target.value)} className="min-h-22 rounded-md border border-[#cfc9bc] bg-white px-3 py-2 text-[15px]" />
            </label>
            <div className="flex items-center justify-between gap-3">
              <span role="status" className="text-[13px] text-[#1f6b45]">
                {saved}
              </span>
              <button type="button" onClick={() => update(selected.id, { admin_note: note || null })} className="min-h-10 rounded-md bg-ink px-4 text-sm font-medium text-white">
                Save note
              </button>
            </div>
          </section>
        )}
      </div>
    </>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Fields } from "@/components/admin/Fields";
import { SaveBar, previewHref, savedText, useUnsavedWarning, type SaveStatus } from "@/components/admin/SectionEditor";
import { changedKeys, fieldKeys, validateFields, type EditorSection } from "@/lib/admin/fields";
import { getBrowserSupabase } from "@/lib/supabase/browser";

type Row = Record<string, unknown> & { id?: string; sort_order?: number };

export interface CollectionConfig {
  table: string;
  /** Plural, e.g. "Tours". */
  title: string;
  /** Singular, e.g. "tour". */
  singular: string;
  description: string;
  sections: EditorSection[];
  newRow: () => Row;
  rowTitle: (r: Row) => string;
  rowSubtitle?: (r: Row) => string;
  rowImage?: (r: Row) => string | null | undefined;
  /** Page that shows this item (for Preview / Live links). */
  pagePath?: (r: Row) => string;
  /** Extra checks, e.g. unique slugs. */
  validate?: (r: Row, all: Row[]) => Record<string, string>;
  /** Related screens shown above the list. */
  links?: { label: string; href: string }[];
}

const READ_ONLY = new Set(["id", "created_at", "updated_at"]);

function payload(row: Row): Row {
  return Object.fromEntries(Object.entries(row).filter(([k]) => !READ_ONLY.has(k)));
}

/**
 * List + editor for one content table: add, edit, duplicate, delete and
 * reorder rows. Every save and delete is confirmed by reading the row back.
 */
export function CollectionEditor({ config }: { config: CollectionConfig }) {
  const { table, sections } = config;
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null); // "new" for an unsaved row
  const [draft, setDraft] = useState<Row | null>(null);
  const [activeSection, setActiveSection] = useState(sections[0]?.id);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<SaveStatus>({ kind: "idle", text: "" });
  const [query, setQuery] = useState("");
  const [busyOrder, setBusyOrder] = useState(false);

  const keys = useMemo(() => fieldKeys(sections, "row"), [sections]);
  const original = selectedId === "new" ? null : (rows.find((r) => r.id === selectedId) ?? null);
  const dirty = !!draft && (selectedId === "new" || (!!original && changedKeys(keys, draft, original).length > 0));
  useUnsavedWarning(dirty);

  const load = useCallback(async () => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const { data, error } = await supabase.from(table).select("*").order("sort_order", { ascending: true });
    if (error) setLoadError(error.message);
    else setRows((data ?? []) as Row[]);
    setLoading(false);
  }, [table]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load
    load();
  }, [load]);

  function confirmLeave() {
    return !dirty || confirm("You have unsaved changes to this item. Leave without saving?");
  }

  function open(row: Row | "new", template?: Row) {
    if (!confirmLeave()) return;
    if (row === "new") {
      setSelectedId("new");
      setDraft(template ?? config.newRow());
    } else {
      setSelectedId(row.id ?? null);
      setDraft({ ...row });
    }
    setErrors({});
    setStatus({ kind: "idle", text: "" });
    setActiveSection(sections[0]?.id);
  }

  async function save() {
    if (!draft) return;
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const allFields = sections.flatMap((s) => s.parts.flatMap((p) => p.fields));
    const others = rows.filter((r) => r.id !== draft.id);
    const errs = { ...validateFields(allFields, draft), ...(config.validate?.(draft, others) ?? {}) };
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = sections.find((s) => s.parts.some((p) => p.fields.some((f) => errs[f.key])));
      if (first) setActiveSection(first.id);
      setStatus({ kind: "error", text: "Some fields need attention before saving." });
      return;
    }
    setStatus({ kind: "saving", text: "Saving…" });
    const isNew = selectedId === "new";
    const body = payload(draft);
    if (isNew) body.sort_order = Math.max(0, ...rows.map((r) => Number(r.sort_order) || 0)) + 1;
    const res = isNew ? await supabase.from(table).insert(body).select("*") : await supabase.from(table).update(body).eq("id", draft.id!).select("*");
    if (res.error || !res.data || res.data.length !== 1) {
      setStatus({ kind: "error", text: `Couldn't save: ${res.error?.message ?? "the database did not confirm the change (check that this account is an admin)."}` });
      return;
    }
    const stored = res.data[0] as Row;
    const mismatched = changedKeys(keys, draft, stored);
    setRows((rs) => (isNew ? [...rs, stored] : rs.map((r) => (r.id === stored.id ? stored : r))));
    setSelectedId(stored.id ?? null);
    setDraft({ ...stored });
    setStatus(
      mismatched.length
        ? { kind: "warn", text: `Saved, but the database stored different values for: ${mismatched.join(", ")}. Check them below.` }
        : { kind: "ok", text: savedText() },
    );
  }

  async function remove() {
    if (!draft) return;
    const title = config.rowTitle(draft) || `this ${config.singular}`;
    if (selectedId === "new") {
      setSelectedId(null);
      setDraft(null);
      return;
    }
    if (!confirm(`Delete “${title}”?\n\nIt disappears from the website at the next Publish. This cannot be undone.\nTip: untick “Published” instead to hide it but keep it.`)) return;
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const { data, error } = await supabase.from(table).delete().eq("id", draft.id!).select("id");
    if (error || !data || data.length !== 1) {
      setStatus({ kind: "error", text: `Couldn't delete: ${error?.message ?? "the database did not confirm the deletion."}` });
      return;
    }
    setRows((rs) => rs.filter((r) => r.id !== draft.id));
    setSelectedId(null);
    setDraft(null);
    setStatus({ kind: "ok", text: `Deleted “${title}”. Publish to remove it from the live website.` });
  }

  function duplicate() {
    if (!draft) return;
    const copy: Row = { ...payload(draft), is_published: false };
    if ("slug" in copy) copy.slug = `${copy.slug}-copy`;
    for (const k of ["title", "name", "question", "guest_name", "caption"]) {
      if (typeof copy[k] === "string") {
        copy[k] = `${copy[k]} (copy)`;
        break;
      }
    }
    open("new", copy);
  }

  async function moveRow(id: string, dir: -1 | 1) {
    const i = rows.findIndex((r) => r.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusyOrder(true);
    const changes = next.map((r, n) => ({ r, order: n + 1 })).filter(({ r, order }) => r.sort_order !== order);
    const results = await Promise.all(changes.map(({ r, order }) => supabase.from(table).update({ sort_order: order }).eq("id", r.id!).select("id, sort_order")));
    setBusyOrder(false);
    const failed = results.find((r) => r.error || !r.data?.length);
    if (failed) {
      setStatus({ kind: "error", text: `Couldn't change the order: ${failed.error?.message ?? "not confirmed by the database."}` });
      load();
      return;
    }
    setRows(next.map((r, n) => ({ ...r, sort_order: n + 1 })));
    if (draft && draft.id) setDraft((d) => (d ? { ...d, sort_order: next.findIndex((r) => r.id === d.id) + 1 } : d));
    setStatus({ kind: "ok", text: "Order saved. Publish to update the live website." });
  }

  const shown = query.trim() ? rows.filter((r) => `${config.rowTitle(r)} ${config.rowSubtitle?.(r) ?? ""}`.toLowerCase().includes(query.trim().toLowerCase())) : rows;
  const current = sections.find((s) => s.id === activeSection) ?? sections[0];
  const pagePath = draft && selectedId !== "new" && config.pagePath ? config.pagePath(draft) : undefined;
  const published = draft?.is_published !== false;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-3xl text-sm text-mute">{config.description}</p>
        {config.links && (
          <div className="flex flex-wrap gap-2">
            {config.links.map((l) => (
              <Link key={l.href} href={l.href} className="a-btn">
                {l.label} →
              </Link>
            ))}
          </div>
        )}
      </div>
      {loadError && <p className="rounded-md bg-[#fbe3de] p-3.5 text-sm text-[#9a3423]">Could not load: {loadError}</p>}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]">
        <section aria-label={`${config.title} list`} className="a-card flex flex-col overflow-hidden xl:sticky xl:top-4 xl:max-h-[calc(100dvh-2rem)]">
          <div className="flex flex-col gap-2.5 border-b border-line p-3">
            <button type="button" className="a-btn a-btn-primary" onClick={() => open("new")}>
              + Add {config.singular}
            </button>
            <label className="sr-only" htmlFor={`${table}-search`}>
              Search {config.title.toLowerCase()}
            </label>
            <input id={`${table}-search`} type="search" className="a-input" placeholder={`Search ${config.title.toLowerCase()}…`} value={query} onChange={(e) => setQuery(e.target.value)} />
            <span className="text-xs text-mute">
              {rows.length} total · {rows.filter((r) => r.is_published !== false).length} published · order here = order on the website
            </span>
          </div>
          {loading ? (
            <p className="p-4 text-mute">Loading…</p>
          ) : shown.length === 0 ? (
            <p className="p-4 text-sm text-mute">Nothing here yet.</p>
          ) : (
            <ul className="overflow-y-auto">
              {shown.map((r) => {
                const img = config.rowImage?.(r);
                const selected = r.id === selectedId;
                return (
                  <li key={r.id} className={`flex items-center gap-1 border-t border-line first:border-t-0 ${selected ? "bg-[#f1ede5] shadow-[inset_3px_0_0_var(--color-ink)]" : ""}`}>
                    <button type="button" aria-pressed={selected} onClick={() => open(r)} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 px-3 py-2 text-left hover:bg-[#faf9f6]">
                      {config.rowImage && (
                        <span className="size-11 shrink-0 overflow-hidden rounded bg-stone">
                          {img && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={img} alt="" className="size-full object-cover" loading="lazy" />
                          )}
                        </span>
                      )}
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium">{config.rowTitle(r) || "(untitled)"}</span>
                        <span className="flex flex-wrap items-center gap-1.5 text-xs text-mute">
                          {r.is_published === false ? <span className="a-badge bg-[#eceae4] text-mute">Draft</span> : <span className="a-badge bg-[#dff0e6] text-[#1f6b45]">Published</span>}
                          {r.show_on_home === true && <span className="a-badge bg-[#e1edef] text-ink-2">Homepage</span>}
                          {r.is_sample === true && <span className="a-badge bg-[#fbe3de] text-[#9a3423]">Sample</span>}
                          <span className="truncate">{config.rowSubtitle?.(r)}</span>
                        </span>
                      </span>
                    </button>
                    {!query && (
                      <span className="flex shrink-0 pr-1">
                        <button type="button" className="flex size-11 items-center justify-center rounded text-mute hover:bg-[#faf9f6] hover:text-ink disabled:opacity-30" aria-label={`Move ${config.rowTitle(r)} up`} disabled={busyOrder || rows[0]?.id === r.id} onClick={() => moveRow(r.id!, -1)}>
                          ▲
                        </button>
                        <button type="button" className="flex size-11 items-center justify-center rounded text-mute hover:bg-[#faf9f6] hover:text-ink disabled:opacity-30" aria-label={`Move ${config.rowTitle(r)} down`} disabled={busyOrder || rows.at(-1)?.id === r.id} onClick={() => moveRow(r.id!, 1)}>
                          ▼
                        </button>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {draft ? (
          <div className="flex min-w-0 flex-col gap-4">
            <div className="a-card flex flex-col gap-4 p-5 md:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs tracking-[0.14em] text-mute uppercase">{selectedId === "new" ? `New ${config.singular}` : `Edit ${config.singular}`}</span>
                  <h2 className="font-display text-3xl">{config.rowTitle(draft) || "(untitled)"}</h2>
                  <span className="text-[13px] text-mute">{published ? "Published: shown on the website after the next Publish." : "Draft: hidden from the website."}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {pagePath && (
                    <a className="a-btn" href={previewHref(pagePath)} target="_blank" rel="noopener">
                      Preview ↗
                    </a>
                  )}
                  {selectedId !== "new" && (
                    <button type="button" className="a-btn" onClick={duplicate}>
                      Duplicate
                    </button>
                  )}
                  <button type="button" className="a-btn a-btn-danger" onClick={remove}>
                    {selectedId === "new" ? "Cancel" : "Delete"}
                  </button>
                </div>
              </div>
              {sections.length > 1 && (
                <div role="tablist" aria-label="Sections" className="flex flex-wrap gap-x-5 border-b border-line">
                  {sections.map((s) => {
                    const hasError = s.parts.some((p) => p.fields.some((f) => errors[f.key]));
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="tab"
                        aria-selected={s.id === current?.id}
                        onClick={() => setActiveSection(s.id)}
                        className={`-mb-px min-h-11 border-b-2 text-sm ${s.id === current?.id ? "border-ink font-semibold" : "border-transparent text-mute hover:text-ink"} ${hasError ? "text-[#9a3423]" : ""}`}
                      >
                        {s.title}
                        {hasError && " •"}
                      </button>
                    );
                  })}
                </div>
              )}
              {current && (
                <div role="tabpanel" className="flex flex-col gap-4 pt-1">
                  {current.description && <p className="text-sm text-mute">{current.description}</p>}
                  {current.parts.map((p, i) => (
                    <Fields key={i} fields={p.fields} value={draft} errors={errors} onChange={(next) => setDraft({ ...draft, ...next })} />
                  ))}
                </div>
              )}
            </div>
            <SaveBar dirty={dirty} status={status} onSave={save} onDiscard={selectedId !== "new" && original ? () => confirm("Discard changes to this item?") && setDraft({ ...original }) : undefined} livePath={pagePath} saveLabel={selectedId === "new" ? `Create ${config.singular}` : "Save changes"} />
          </div>
        ) : (
          <div className="a-card flex flex-col items-start gap-3 p-7">
            <p className="text-mute">Choose a {config.singular} on the left to edit it, or add a new one.</p>
            {status.text && <StatusMessage status={status} />}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusMessage({ status }: { status: SaveStatus }) {
  return <p className={`text-sm ${status.kind === "error" ? "text-[#9a3423]" : "text-[#1f6b45]"}`}>{status.text}</p>;
}

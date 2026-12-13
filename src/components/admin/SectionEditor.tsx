"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Fields } from "@/components/admin/Fields";
import { changedKeys, fieldKeys, validateFields, type EditorSection } from "@/lib/admin/fields";
import type { Source } from "@/lib/admin/sources";

type Row = Record<string, unknown>;
export type SaveStatus = { kind: "idle" | "saving" | "ok" | "warn" | "error"; text: string };

/** Warns before leaving the page with unsaved changes. */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);
}

export function previewHref(path: string, anchor?: string) {
  return `/admin/preview/?path=${encodeURIComponent(path)}${anchor ? `#${anchor}` : ""}`;
}

export function StatusLine({ status }: { status: SaveStatus }) {
  const tone = { idle: "text-mute", saving: "text-mute", ok: "text-[#1f6b45]", warn: "text-gold-text", error: "text-[#9a3423]" }[status.kind];
  return (
    <span role="status" className={`text-[13px] ${tone}`}>
      {status.text}
    </span>
  );
}

export const savedText = () =>
  `Saved and checked against the database at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}. Preview it, then Publish to put it live.`;

/**
 * Editor for one screen made of sections (left) and fields (right). Fields can
 * come from several sources (e.g. the homepage row and the homepage copy);
 * Save writes every changed source, then re-reads it to confirm the database
 * holds exactly what was typed.
 */
export function SectionEditor({
  sources,
  sections,
  defaults,
  previewPath,
  livePath,
  intro,
}: {
  sources: Record<string, Source>;
  sections: EditorSection[];
  /** Per-source defaults; enables "Reset section to default". */
  defaults?: Record<string, Row>;
  previewPath?: string;
  livePath?: string;
  intro?: React.ReactNode;
}) {
  const [values, setValues] = useState<Record<string, Row> | null>(null);
  const [saved, setSaved] = useState<Record<string, Row>>({});
  const [loadError, setLoadError] = useState("");
  const [active, setActive] = useState(sections[0]?.id);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<SaveStatus>({ kind: "idle", text: "" });

  useEffect(() => {
    let cancelled = false;
    Promise.all(Object.entries(sources).map(async ([id, src]) => [id, await src.load()] as const))
      .then((entries) => {
        if (cancelled) return;
        const v = Object.fromEntries(entries);
        setValues(v);
        setSaved(v);
      })
      .catch((e: unknown) => !cancelled && setLoadError(e instanceof Error ? e.message : String(e)));
    return () => {
      cancelled = true;
    };
  }, [sources]);

  const keysBySource = useMemo(() => Object.fromEntries(Object.keys(sources).map((id) => [id, fieldKeys(sections, id)])), [sources, sections]);
  const dirtySources = values ? Object.keys(sources).filter((id) => changedKeys(keysBySource[id], values[id], saved[id]).length > 0) : [];
  const dirty = dirtySources.length > 0;
  useUnsavedWarning(dirty);

  const sectionDirty = (s: EditorSection) => !!values && s.parts.some((p) => changedKeys(p.fields.map((f) => f.key), values[p.source], saved[p.source]).length > 0);

  if (loadError) return <p className="rounded-md bg-[#fbe3de] p-4 text-sm text-[#9a3423]">{loadError}</p>;
  if (!values) return <p className="text-mute">Loading…</p>;

  const current = sections.find((s) => s.id === active) ?? sections[0];

  async function save() {
    if (!values) return;
    const errs: Record<string, string> = {};
    for (const s of sections) {
      for (const p of s.parts) {
        for (const [k, msg] of Object.entries(validateFields(p.fields, values[p.source]))) errs[`${p.source}.${k}`] = msg;
      }
    }
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = sections.find((s) => s.parts.some((p) => p.fields.some((f) => errs[`${p.source}.${f.key}`])));
      if (first) setActive(first.id);
      setStatus({ kind: "error", text: "Some fields need attention before saving." });
      return;
    }
    setStatus({ kind: "saving", text: "Saving…" });
    try {
      const mismatched: string[] = [];
      const nextSaved = { ...saved };
      const nextValues = { ...values };
      for (const id of dirtySources) {
        const keys = keysBySource[id];
        const stored = await sources[id].save(values[id], keys);
        mismatched.push(...changedKeys(keys, values[id], stored));
        nextSaved[id] = { ...saved[id], ...stored };
        nextValues[id] = { ...values[id], ...stored };
      }
      setSaved(nextSaved);
      setValues(nextValues);
      setStatus(
        mismatched.length
          ? { kind: "warn", text: `Saved, but the database stored different values for: ${mismatched.join(", ")}. Check them below.` }
          : { kind: "ok", text: savedText() },
      );
    } catch (e) {
      setStatus({ kind: "error", text: `Couldn't save: ${e instanceof Error ? e.message : String(e)}` });
    }
  }

  function discard() {
    if (!confirm("Discard all unsaved changes on this screen?")) return;
    setValues(saved);
    setErrors({});
    setStatus({ kind: "idle", text: "" });
  }

  function resetSection() {
    if (!defaults || !values || !current) return;
    if (!confirm(`Reset “${current.title}” to the original text? You can still discard before saving.`)) return;
    const next = { ...values };
    for (const p of current.parts) {
      const d = defaults[p.source];
      if (!d) continue;
      next[p.source] = { ...next[p.source], ...Object.fromEntries(p.fields.filter((f) => f.key in d).map((f) => [f.key, d[f.key]])) };
    }
    setValues(next);
  }

  const canReset = !!defaults && !!current?.parts.some((p) => defaults[p.source]);

  return (
    <div className="flex flex-col gap-5">
      {intro}
      <div className="grid items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
        <nav aria-label="Sections" className="a-card flex flex-row gap-1 overflow-x-auto p-2 lg:sticky lg:top-4 lg:flex-col">
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-current={s.id === current?.id ? "true" : undefined}
              onClick={() => setActive(s.id)}
              className={`flex min-h-11 items-center justify-between gap-2 rounded-md px-3 text-left text-sm whitespace-nowrap lg:whitespace-normal ${s.id === current?.id ? "bg-[#f1ede5] font-semibold shadow-[inset_3px_0_0_var(--color-ink)]" : "hover:bg-[#faf9f6]"}`}
            >
              {s.title}
              {sectionDirty(s) && <span aria-label="unsaved changes" className="size-2 shrink-0 rounded-full bg-coral" />}
            </button>
          ))}
        </nav>

        {current && (
          <section aria-labelledby={`sec-${current.id}`} className="a-card flex flex-col gap-6 p-5 md:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex max-w-2xl flex-col gap-1">
                <h2 id={`sec-${current.id}`} className="font-display text-2xl">
                  {current.title}
                </h2>
                {current.description && <p className="text-sm text-mute">{current.description}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                {previewPath && (
                  <a className="a-btn" href={previewHref(previewPath, current.anchor)} target="_blank" rel="noopener">
                    Preview ↗
                  </a>
                )}
                {canReset && (
                  <button type="button" className="a-btn" onClick={resetSection}>
                    Reset to default
                  </button>
                )}
              </div>
            </div>
            {current.parts.map((p, i) => (
              <Fields
                key={`${p.source}-${i}`}
                fields={p.fields}
                value={values[p.source]}
                errors={Object.fromEntries(Object.entries(errors).filter(([k]) => k.startsWith(`${p.source}.`)).map(([k, v]) => [k.slice(p.source.length + 1), v]))}
                onChange={(next) => setValues({ ...values, [p.source]: { ...values[p.source], ...next } })}
              />
            ))}
            {current.links && current.links.length > 0 && (
              <ul className="flex flex-wrap gap-2 border-t border-line pt-4">
                {current.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="a-btn">
                      {l.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>

      <SaveBar dirty={dirty} status={status} onSave={save} onDiscard={discard} previewPath={previewPath} livePath={livePath} />
    </div>
  );
}

export function SaveBar({
  dirty,
  status,
  onSave,
  onDiscard,
  previewPath,
  livePath,
  saveLabel = "Save changes",
  children,
}: {
  dirty: boolean;
  status: SaveStatus;
  onSave: () => void;
  onDiscard?: () => void;
  previewPath?: string;
  livePath?: string;
  saveLabel?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="a-card sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 px-4 py-3 shadow-lg">
      <div className="flex min-w-0 flex-1 flex-col">
        {dirty && status.kind !== "saving" && <span className="text-[13px] font-medium text-coral">You have unsaved changes.</span>}
        <StatusLine status={status} />
      </div>
      <div className="flex flex-wrap gap-2">
        {children}
        {previewPath && (
          <a className="a-btn" href={previewHref(previewPath)} target="_blank" rel="noopener" title="Shows saved changes before they are published">
            Preview saved ↗
          </a>
        )}
        {livePath && (
          <a className="a-btn" href={livePath} target="_blank" rel="noopener" title="The published website">
            Live page ↗
          </a>
        )}
        {onDiscard && (
          <button type="button" className="a-btn" disabled={!dirty || status.kind === "saving"} onClick={onDiscard}>
            Discard
          </button>
        )}
        <button type="button" className="a-btn a-btn-primary" disabled={!dirty || status.kind === "saving"} onClick={onSave}>
          {status.kind === "saving" ? "Saving…" : saveLabel}
        </button>
      </div>
    </div>
  );
}

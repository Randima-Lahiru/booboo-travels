"use client";

import { useId } from "react";
import { MediaInput } from "@/components/admin/MediaPicker";
import { slugify, type FieldDef, type ListField } from "@/lib/admin/fields";

type Row = Record<string, unknown>;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Renders a list of field definitions for one value object. */
export function Fields({ fields, value, onChange, errors = {} }: { fields: FieldDef[]; value: Row; onChange: (next: Row) => void; errors?: Record<string, string> }) {
  return (
    <div className="grid gap-x-5 gap-y-5 md:grid-cols-2">
      {fields.map((f) => (
        <div key={f.key} className={f.wide || f.type === "list" || f.type === "strings" || f.type === "image" || f.type === "video" || f.type === "textarea" ? "md:col-span-2" : ""}>
          <Field field={f} value={value[f.key]} row={value} error={errors[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} />
        </div>
      ))}
    </div>
  );
}

function Field({ field: f, value, row, error, onChange }: { field: FieldDef; value: unknown; row: Row; error?: string; onChange: (v: unknown) => void }) {
  const id = useId();
  const helpId = `${id}-help`;
  const describedBy = [f.help ? helpId : "", error ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;
  const label = (
    <span>
      {f.label}
      {f.required && <span aria-hidden="true"> *</span>}
    </span>
  );
  const help = f.help && (
    <span id={helpId} className="a-help">
      {f.help}
    </span>
  );
  const err = error && (
    <span id={`${id}-err`} role="alert" className="text-xs font-normal text-[#9a3423]">
      {error}
    </span>
  );
  const str = typeof value === "string" ? value : value == null ? "" : String(value);

  switch (f.type) {
    case "text":
    case "url":
    case "email":
      return (
        <label className="a-label" htmlFor={id}>
          {label}
          <input
            id={id}
            type={f.type === "email" ? "email" : "text"}
            inputMode={f.type === "url" ? "url" : undefined}
            className="a-input"
            value={str}
            placeholder={f.placeholder}
            maxLength={f.maxLength}
            required={f.required}
            aria-invalid={!!error || undefined}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)}
          />
          {help}
          {err}
        </label>
      );

    case "textarea":
      return (
        <label className="a-label" htmlFor={id}>
          {label}
          <textarea id={id} className="a-input" rows={f.rows ?? 4} value={str} placeholder={f.placeholder} maxLength={f.maxLength} aria-invalid={!!error || undefined} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)} />
          {help}
          {err}
        </label>
      );

    case "slug":
      return (
        <div className="a-label">
          <label htmlFor={id}>{label}</label>
          <div className="flex gap-2">
            <input id={id} type="text" className="a-input font-mono text-sm" value={str} aria-invalid={!!error || undefined} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value.toLowerCase())} />
            <button type="button" className="a-btn" onClick={() => onChange(slugify(String(row[f.from] ?? "")))}>
              Make from title
            </button>
          </div>
          {help}
          {err}
        </div>
      );

    case "image":
    case "video":
      return (
        <div className="a-label">
          <label htmlFor={id}>{label}</label>
          <MediaInput id={id} kind={f.type} value={str} onChange={onChange} invalid={!!error} />
          {help}
          {err}
        </div>
      );

    case "number":
      return (
        <label className="a-label" htmlFor={id}>
          {label}
          <input
            id={id}
            type="number"
            className="a-input"
            value={value == null ? "" : String(value)}
            min={f.min}
            max={f.max}
            aria-invalid={!!error || undefined}
            aria-describedby={describedBy}
            onChange={(e) => {
              const raw = e.target.value;
              onChange(raw === "" ? (f.nullable ? null : 0) : Number(raw));
            }}
          />
          {help}
          {err}
        </label>
      );

    case "checkbox":
      return (
        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm" htmlFor={id}>
          <input id={id} type="checkbox" className="mt-1 size-5 accent-[var(--color-ink)]" checked={value === true} aria-describedby={describedBy} onChange={(e) => onChange(e.target.checked)} />
          <span className="flex flex-col gap-0.5">
            <span className="font-medium">{f.label}</span>
            {help}
          </span>
        </label>
      );

    case "select":
      return (
        <label className="a-label" htmlFor={id}>
          {label}
          <select id={id} className="a-input" value={str} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)}>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {help}
          {err}
        </label>
      );

    case "months": {
      const months = Array.isArray(value) ? (value as number[]) : [];
      return (
        <fieldset className="a-label" aria-describedby={describedBy}>
          <legend className="mb-1.5">{f.label}</legend>
          <div className="flex flex-wrap gap-1.5">
            {MONTHS.map((m, i) => {
              const n = i + 1;
              const on = months.includes(n);
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange(on ? months.filter((x) => x !== n) : [...months, n].sort((a, b) => a - b))}
                  className={`min-h-11 min-w-12 rounded-md border px-2 text-sm ${on ? "border-ink bg-ink text-white" : "border-[#cfc9bc] bg-white"}`}
                >
                  {m}
                </button>
              );
            })}
          </div>
          {help}
        </fieldset>
      );
    }

    case "strings": {
      const items = Array.isArray(value) ? (value as string[]) : [];
      return (
        <fieldset className="a-label" aria-describedby={describedBy}>
          <legend className="mb-1.5">{label}</legend>
          {help}
          <ul className="flex flex-col gap-2">
            {items.map((s, i) => (
              <li key={i} className="flex gap-2">
                <input type="text" className="a-input" aria-label={`${f.label} ${i + 1}`} value={s} placeholder={f.placeholder} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
                <ItemControls index={i} count={items.length} onMove={(to) => onChange(move(items, i, to))} onRemove={() => onChange(items.filter((_, j) => j !== i))} label={`${f.label} ${i + 1}`} />
              </li>
            ))}
          </ul>
          <button type="button" className="a-btn self-start" onClick={() => onChange([...items, ""])}>
            + {f.addLabel ?? "Add line"}
          </button>
          {err}
        </fieldset>
      );
    }

    case "list":
      return <ListEditor field={f} value={value} onChange={onChange} help={help} err={err} />;
  }
}

function ListEditor({ field: f, value, onChange, help, err }: { field: ListField; value: unknown; onChange: (v: unknown) => void; help: React.ReactNode; err: React.ReactNode }) {
  const items = Array.isArray(value) ? (value as Row[]) : [];
  const blank = () => f.newItem?.() ?? Object.fromEntries(f.fields.map((x) => [x.key, x.type === "checkbox" ? false : x.type === "strings" || x.type === "list" ? [] : ""]));
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="a-label mb-1.5">{f.label}</legend>
      {help}
      {items.length === 0 && <p className="text-sm text-mute">Nothing added yet.</p>}
      <ol className="flex flex-col gap-3">
        {items.map((item, i) => {
          const title = f.itemTitle?.(item, i) || `${f.itemLabel} ${i + 1}`;
          return (
            <li key={i} className="rounded-lg border border-line bg-[#faf9f6] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <strong className="text-sm font-semibold">{title}</strong>
                <ItemControls
                  index={i}
                  count={items.length}
                  label={title}
                  onMove={(to) => onChange(move(items, i, to))}
                  onRemove={f.fixed ? undefined : () => confirm(`Remove “${title}”?`) && onChange(items.filter((_, j) => j !== i))}
                />
              </div>
              <Fields fields={f.fields} value={item} onChange={(next) => onChange(items.map((x, j) => (j === i ? next : x)))} />
            </li>
          );
        })}
      </ol>
      {!f.fixed && (
        <button type="button" className="a-btn self-start" onClick={() => onChange([...items, blank()])}>
          + Add {f.itemLabel.toLowerCase()}
        </button>
      )}
      {err}
    </fieldset>
  );
}

function ItemControls({ index, count, label, onMove, onRemove }: { index: number; count: number; label: string; onMove: (to: number) => void; onRemove?: () => void }) {
  return (
    <span className="flex shrink-0 gap-1.5">
      <button type="button" className="a-btn a-btn-icon" aria-label={`Move ${label} up`} title="Move up" disabled={index === 0} onClick={() => onMove(index - 1)}>
        ↑
      </button>
      <button type="button" className="a-btn a-btn-icon" aria-label={`Move ${label} down`} title="Move down" disabled={index === count - 1} onClick={() => onMove(index + 1)}>
        ↓
      </button>
      {onRemove && (
        <button type="button" className="a-btn a-btn-danger a-btn-icon" aria-label={`Remove ${label}`} title="Remove" onClick={onRemove}>
          ✕
        </button>
      )}
    </span>
  );
}

function move<T>(arr: T[], from: number, to: number): T[] {
  const next = [...arr];
  const [x] = next.splice(from, 1);
  next.splice(to, 0, x);
  return next;
}

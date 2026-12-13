/**
 * Declarative form definitions for the admin. Each editor screen is a list of
 * sections; each section has fields that read/write one data source
 * (a table row or a page_content entry).
 */

type Row = Record<string, unknown>;

interface Base {
  key: string;
  label: string;
  help?: string;
  /** Span both columns of the form grid. */
  wide?: boolean;
  required?: boolean;
}

export interface TextField extends Base {
  type: "text" | "textarea" | "url" | "email";
  placeholder?: string;
  rows?: number;
  maxLength?: number;
}
export interface SlugField extends Base {
  type: "slug";
  /** Field the "Make from title" button reads. */
  from: string;
}
export interface ImageField extends Base {
  type: "image";
}
export interface VideoField extends Base {
  type: "video";
}
export interface NumberField extends Base {
  type: "number";
  min?: number;
  max?: number;
  /** Empty input saves null. */
  nullable?: boolean;
}
export interface CheckboxField extends Base {
  type: "checkbox";
}
export interface SelectField extends Base {
  type: "select";
  options: { value: string; label: string }[];
}
export interface StringsField extends Base {
  type: "strings";
  addLabel?: string;
  placeholder?: string;
}
export interface MonthsField extends Base {
  type: "months";
}
export interface ListField extends Base {
  type: "list";
  fields: FieldDef[];
  /** Heading for each item; defaults to "<itemLabel> <n>". */
  itemTitle?: (item: Row, index: number) => string;
  itemLabel: string;
  /** No add/remove (only edit and reorder). */
  fixed?: boolean;
  newItem?: () => Row;
}

export type FieldDef = TextField | SlugField | ImageField | VideoField | NumberField | CheckboxField | SelectField | StringsField | MonthsField | ListField;

export interface FieldPart {
  /** Key in the editor's `sources`. */
  source: string;
  fields: FieldDef[];
}

export interface EditorSection {
  id: string;
  title: string;
  description?: string;
  parts: FieldPart[];
  /** Related screens, e.g. "Choose which tours appear → Tours". */
  links?: { label: string; href: string }[];
  /** Anchor on the previewed page (e.g. "home-tours"). */
  anchor?: string;
}

export const ITALIC_HELP = "Wrap words in _underscores_ to show them in italics.";

/* Small builders to keep the schemas readable. */
export const text = (key: string, label: string, help?: string, extra: Partial<TextField> = {}): TextField => ({ key, label, help, type: "text", ...extra });
export const area = (key: string, label: string, help?: string, rows = 4): TextField => ({ key, label, help, type: "textarea", rows, wide: true });
export const url = (key: string, label: string, help?: string): TextField => ({ key, label, help, type: "url" });
export const image = (key: string, label: string, help?: string): ImageField => ({ key, label, help, type: "image", wide: true });
export const VIDEO_HELP =
  "Optional. A short silent loop (10–20 s, MP4, ideally under 8 MB) that plays behind the text. The photo above is shown while it loads, as its first frame, and to visitors who turn off motion or use data saver. Every visitor downloads the whole video, so keep it small.";
export const video = (key: string, label = "Background video", help = VIDEO_HELP): VideoField => ({ key, label, help, type: "video", wide: true });
export const check = (key: string, label: string, help?: string): CheckboxField => ({ key, label, help, type: "checkbox" });
export const strings = (key: string, label: string, help?: string, addLabel?: string): StringsField => ({ key, label, help, type: "strings", wide: true, addLabel });
export const select = (key: string, label: string, options: Record<string, string>, help?: string): SelectField => ({
  key,
  label,
  help,
  type: "select",
  options: Object.entries(options).map(([value, l]) => ({ value, label: l })),
});
export const list = (key: string, label: string, itemLabel: string, fields: FieldDef[], extra: Partial<ListField> = {}): ListField => ({
  key,
  label,
  itemLabel,
  fields,
  type: "list",
  wide: true,
  ...extra,
});

export function section(id: string, title: string, source: string, fields: FieldDef[], extra: Partial<EditorSection> = {}): EditorSection {
  return { id, title, parts: [{ source, fields }], ...extra };
}

/** Errors for required fields and slugs, keyed by field key. */
export function validateFields(fields: FieldDef[], value: Row): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const f of fields) {
    const v = value[f.key];
    if (f.required && (v == null || (typeof v === "string" && v.trim() === "") || (Array.isArray(v) && v.length === 0))) {
      errors[f.key] = `${f.label} is required.`;
    }
    if (f.type === "slug" && typeof v === "string" && v && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)) {
      errors[f.key] = "Use lowercase letters, numbers and single hyphens only (for example: tea-country-escape).";
    }
    if (f.type === "number" && v != null && v !== "") {
      const n = Number(v);
      if (!Number.isFinite(n)) errors[f.key] = "Enter a number.";
      else if (f.min != null && n < f.min) errors[f.key] = `Must be at least ${f.min}.`;
      else if (f.max != null && n > f.max) errors[f.key] = `Must be at most ${f.max}.`;
    }
    if (f.type === "email" && typeof v === "string" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      errors[f.key] = "Enter a valid email address.";
    }
  }
  return errors;
}

export function slugify(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** JSON with sorted keys, for comparing what was saved with what came back. */
export function stableJson(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableJson).join(",")}]`;
  if (v && typeof v === "object") {
    return `{${Object.keys(v as Row)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableJson((v as Row)[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v ?? null);
}

/** Keys of `fields` whose values differ between a and b. */
export function changedKeys(keys: string[], a: Row, b: Row): string[] {
  return keys.filter((k) => stableJson(a[k]) !== stableJson(b[k]));
}

export function fieldKeys(sections: EditorSection[], source: string): string[] {
  return sections.flatMap((s) => s.parts.filter((p) => p.source === source).flatMap((p) => p.fields.map((f) => f.key)));
}

/**
 * Site theme: colour tokens and fonts the admin can change (Admin → Theme & colours).
 * Client-safe: used by the public layout at build time and by the admin editor/preview.
 *
 * Each colour maps to a Tailwind token in src/app/globals.css (`--color-<key>`),
 * so overriding the CSS variable restyles every utility that uses it.
 */

export const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export type ThemeColorGroup = "brand" | "backgrounds" | "text" | "lines";

export interface ThemeColorDef {
  key: string;
  label: string;
  help: string;
  group: ThemeColorGroup;
  default: string;
}

export const THEME_COLOR_GROUPS: { id: ThemeColorGroup; title: string; description: string }[] = [
  { id: "text", title: "Font colours", description: "Colours of headings, paragraphs and small labels, on light and on dark backgrounds." },
  { id: "brand", title: "Brand colours", description: "The main teal, the gold accent and the coral highlight used for buttons, dark bands and badges." },
  { id: "backgrounds", title: "Backgrounds", description: "Page and section background colours." },
  { id: "lines", title: "Lines & borders", description: "Divider lines between items and around cards." },
];

export const THEME_COLORS: ThemeColorDef[] = [
  // Font colours
  { key: "heading", group: "text", label: "Headings", help: "Page and section titles on light backgrounds.", default: "#0d3b40" },
  { key: "copy", group: "text", label: "Main text", help: "Default text colour on light backgrounds (menus, lists, form text).", default: "#0d3b40" },
  { key: "body", group: "text", label: "Paragraph text", help: "Intro paragraphs, FAQ answers and itinerary descriptions.", default: "#233537" },
  { key: "mute", group: "text", label: "Secondary text", help: "Summaries, captions and small notes.", default: "#4f5f5e" },
  { key: "gold-text", group: "text", label: "Small labels (eyebrows)", help: "The small uppercase labels above headings and on links.", default: "#8a5510" },
  { key: "heading-on-dark", group: "text", label: "Headings on dark backgrounds", help: "Titles over photos, in the dark 'Why travel with us' band and the footer.", default: "#f7f6f2" },
  { key: "on-dark", group: "text", label: "Text on dark backgrounds", help: "Paragraphs and links over photos, in dark bands and the footer.", default: "#f7f6f2" },
  { key: "gold-on-dark", group: "text", label: "Small labels on dark backgrounds", help: "Uppercase labels in dark bands and over photos.", default: "#f2b544" },
  { key: "error", group: "text", label: "Error messages", help: "Form errors.", default: "#9a3423" },

  // Brand
  { key: "ink", group: "brand", label: "Primary (lagoon teal)", help: "Dark bands, solid buttons, photo overlays and the footer.", default: "#0d3b40" },
  { key: "ink-2", group: "brand", label: "Primary, hover", help: "Solid buttons when hovered.", default: "#17565b" },
  { key: "gold", group: "brand", label: "Accent (sunset gold)", help: "Focus outlines, review photo rings, admin highlights.", default: "#e8a928" },
  { key: "coral", group: "brand", label: "Highlight (coral)", help: "The 'Since 2023' badge. Use sparingly.", default: "#e5604b" },
  { key: "whatsapp", group: "brand", label: "WhatsApp button", help: "The floating chat button.", default: "#1f7a4d" },

  // Backgrounds
  { key: "porcelain", group: "backgrounds", label: "Page background", help: "Main background. Also the light buttons and review cards.", default: "#f7f6f2" },
  { key: "sand", group: "backgrounds", label: "Alternate section background", help: "Signature tours, guest moments and other alternating bands.", default: "#efebe3" },
  { key: "stone", group: "backgrounds", label: "Reviews band & photo placeholders", help: "Behind reviews and while photos load.", default: "#e9e4da" },
  { key: "cream", group: "backgrounds", label: "Inquiry section background", help: "Behind the homepage inquiry form.", default: "#f1ede5" },
  { key: "card", group: "backgrounds", label: "Cards & panels", help: "The tour request panel and similar boxes.", default: "#ffffff" },

  // Lines
  { key: "line", group: "lines", label: "Light lines", help: "Thin separators and card borders.", default: "#ded8cc" },
  { key: "rule", group: "lines", label: "Strong lines", help: "Dividers in lists, accordions and figure strips.", default: "#cfc7b7" },
];

export const DEFAULT_COLORS: Record<string, string> = Object.fromEntries(THEME_COLORS.map((c) => [c.key, c.default]));

export interface FontOption {
  id: string;
  label: string;
  /** CSS font-family stack. null = the self-hosted default loaded by next/font. */
  family: string | null;
  /** Google Fonts css2 "family=" value. null for the default. */
  google: string | null;
}

export const DISPLAY_FONTS: FontOption[] = [
  { id: "bodoni-moda", label: "Bodoni Moda (default)", family: null, google: null },
  { id: "playfair-display", label: "Playfair Display", family: "'Playfair Display', Georgia, serif", google: "Playfair+Display:ital,wght@0,400..700;1,400..700" },
  { id: "cormorant-garamond", label: "Cormorant Garamond", family: "'Cormorant Garamond', Georgia, serif", google: "Cormorant+Garamond:ital,wght@0,400..700;1,400..700" },
  { id: "dm-serif-display", label: "DM Serif Display", family: "'DM Serif Display', Georgia, serif", google: "DM+Serif+Display:ital@0;1" },
  { id: "libre-baskerville", label: "Libre Baskerville", family: "'Libre Baskerville', Georgia, serif", google: "Libre+Baskerville:ital,wght@0,400;0,700;1,400" },
  { id: "lora", label: "Lora", family: "Lora, Georgia, serif", google: "Lora:ital,wght@0,400..700;1,400..700" },
  { id: "prata", label: "Prata", family: "Prata, Georgia, serif", google: "Prata" },
];

export const BODY_FONTS: FontOption[] = [
  { id: "jost", label: "Jost (default)", family: null, google: null },
  { id: "inter", label: "Inter", family: "Inter, system-ui, sans-serif", google: "Inter:wght@300..700" },
  { id: "lato", label: "Lato", family: "Lato, system-ui, sans-serif", google: "Lato:ital,wght@0,300;0,400;0,700;1,400" },
  { id: "montserrat", label: "Montserrat", family: "Montserrat, system-ui, sans-serif", google: "Montserrat:wght@300..700" },
  { id: "nunito-sans", label: "Nunito Sans", family: "'Nunito Sans', system-ui, sans-serif", google: "Nunito+Sans:wght@300..700" },
  { id: "source-sans-3", label: "Source Sans 3", family: "'Source Sans 3', system-ui, sans-serif", google: "Source+Sans+3:wght@300..700" },
  { id: "work-sans", label: "Work Sans", family: "'Work Sans', system-ui, sans-serif", google: "Work+Sans:wght@300..700" },
];

export interface ThemeFonts {
  display: string;
  body: string;
}

export interface Theme {
  /** Colour key → #rrggbb. Only keys in THEME_COLORS are used. */
  colors: Record<string, string>;
  fonts: ThemeFonts;
}

export const DEFAULT_FONTS: ThemeFonts = { display: "bodoni-moda", body: "jost" };
export const DEFAULT_THEME: Theme = { colors: { ...DEFAULT_COLORS }, fonts: { ...DEFAULT_FONTS } };

/** Fills in defaults and drops anything that isn't a known key with a valid value. */
export function normalizeTheme(raw: { colors?: unknown; fonts?: unknown } | null | undefined): Theme {
  const colors: Record<string, string> = { ...DEFAULT_COLORS };
  const rc = (raw?.colors ?? {}) as Record<string, unknown>;
  for (const def of THEME_COLORS) {
    const v = rc[def.key];
    if (typeof v === "string" && HEX_COLOR.test(v)) colors[def.key] = v.toLowerCase();
  }
  const rf = (raw?.fonts ?? {}) as Record<string, unknown>;
  const display = DISPLAY_FONTS.some((f) => f.id === rf.display) ? (rf.display as string) : DEFAULT_FONTS.display;
  const body = BODY_FONTS.some((f) => f.id === rf.body) ? (rf.body as string) : DEFAULT_FONTS.body;
  return { colors, fonts: { display, body } };
}

/**
 * CSS that applies the theme. Values are validated again here because the
 * output is injected into a <style> element.
 */
export function themeCss(theme: Theme, selector = ":root"): string {
  const decls: string[] = [];
  for (const def of THEME_COLORS) {
    const v = theme.colors[def.key];
    if (v && HEX_COLOR.test(v) && v.toLowerCase() !== def.default) decls.push(`--color-${def.key}:${v}`);
  }
  const display = DISPLAY_FONTS.find((f) => f.id === theme.fonts.display);
  const body = BODY_FONTS.find((f) => f.id === theme.fonts.body);
  if (display?.family) decls.push(`--font-display:${display.family}`);
  if (body?.family) decls.push(`--font-sans:${body.family}`);
  return decls.length ? `${selector}{${decls.join(";")}}` : "";
}

/** Google Fonts stylesheet for non-default fonts, or null. */
export function themeFontHref(theme: Theme): string | null {
  const families = [DISPLAY_FONTS.find((f) => f.id === theme.fonts.display), BODY_FONTS.find((f) => f.id === theme.fonts.body)]
    .map((f) => f?.google)
    .filter((g): g is string => !!g);
  if (families.length === 0) return null;
  return `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join("&")}&display=swap`;
}

/** WCAG contrast ratio between two #rrggbb colours (1–21). */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Text/background pairs checked for readability in the admin. */
export const CONTRAST_CHECKS: { text: string; bg: string; label: string; min: number }[] = [
  { text: "heading", bg: "porcelain", label: "Headings on the page background", min: 3 },
  { text: "copy", bg: "porcelain", label: "Main text on the page background", min: 4.5 },
  { text: "body", bg: "porcelain", label: "Paragraph text on the page background", min: 4.5 },
  { text: "mute", bg: "porcelain", label: "Secondary text on the page background", min: 4.5 },
  { text: "mute", bg: "sand", label: "Secondary text on alternate sections", min: 4.5 },
  { text: "gold-text", bg: "porcelain", label: "Small labels on the page background", min: 4.5 },
  { text: "gold-text", bg: "sand", label: "Small labels on alternate sections", min: 4.5 },
  { text: "heading-on-dark", bg: "ink", label: "Headings on dark bands", min: 3 },
  { text: "on-dark", bg: "ink", label: "Text on dark bands", min: 4.5 },
  { text: "gold-on-dark", bg: "ink", label: "Small labels on dark bands", min: 4.5 },
  { text: "porcelain", bg: "ink", label: "Solid button text", min: 4.5 },
  { text: "error", bg: "porcelain", label: "Error messages", min: 4.5 },
];

/**
 * Renders admin-written text where _words in underscores_ become italics
 * (used for display titles such as "On the road, _together._").
 */
export function Emph({ text }: { text: string }) {
  const parts = text.split(/_([^_]+)_/g);
  if (parts.length === 1) return <>{text}</>;
  return <>{parts.map((p, i) => (i % 2 === 1 ? <em key={i}>{p}</em> : p))}</>;
}

/** Plain-text version (for alt text, metadata). */
export function stripEmph(text: string): string {
  return text.replace(/_([^_]+)_/g, "$1");
}

/** Splits text into paragraphs on blank lines. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Small formatting helpers, safe to import from client components. */

export function formatUsd(value: number | null): string {
  return value == null ? "On request" : `US$${value.toLocaleString("en-US")}`;
}

export function daysLabel(days: number): string {
  return days === 1 ? "1 day" : `${days} days`;
}

/** wa.me link from a phone number. Returns "" while the number is empty or the +94 77 000 0000 placeholder. */
export function whatsappLink(number: string, text?: string): string {
  const digits = number.replace(/\D/g, "");
  if (!digits || /^94770{7}$/.test(digits)) return "";
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

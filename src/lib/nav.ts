/** True when `pathname` is inside the nav item's section. */
export function isActive(href: string, pathname: string): boolean {
  if (!href.startsWith("/")) return false;
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href.replace(/\/$/, ""));
}

/** Public pages that always exist (for the sitemap and the admin preview). */
export const STATIC_PAGES = ["/", "/about/", "/tours/", "/destinations/", "/custom-tour/", "/gallery/", "/contact/"] as const;

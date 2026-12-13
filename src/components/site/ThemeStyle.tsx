import { themeCss, themeFontHref, type Theme } from "@/lib/theme";

/**
 * Applies the admin's colours and fonts by overriding the CSS variables from
 * globals.css. The CSS is built only from validated values (src/lib/theme.ts).
 * `selector` scopes it (the admin theme editor previews inside one element).
 */
export function ThemeStyle({ theme, selector = ":root" }: { theme: Theme; selector?: string }) {
  const css = themeCss(theme, selector);
  const fontHref = themeFontHref(theme);
  return (
    <>
      {/* precedence: React hoists the stylesheet into <head>. */}
      {fontHref && <link rel="stylesheet" href={fontHref} precedence="default" />}
      {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
    </>
  );
}

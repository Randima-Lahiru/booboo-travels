"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SaveBar, savedText, useUnsavedWarning, type SaveStatus } from "@/components/admin/SectionEditor";
import { ThemeStyle } from "@/components/site/ThemeStyle";
import { HomeView } from "@/components/views/HomeView";
import { stableJson } from "@/lib/admin/fields";
import { fetchSiteContent, isMissingTable } from "@/lib/site-data";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import {
  BODY_FONTS,
  CONTRAST_CHECKS,
  DEFAULT_COLORS,
  DEFAULT_FONTS,
  DISPLAY_FONTS,
  HEX_COLOR,
  THEME_COLORS,
  THEME_COLOR_GROUPS,
  contrastRatio,
  normalizeTheme,
  type Theme,
} from "@/lib/theme";
import type { SiteContent } from "@/lib/types";

/** Only values that differ from the defaults are stored. */
function toRow(theme: Theme) {
  return {
    colors: Object.fromEntries(Object.entries(theme.colors).filter(([k, v]) => DEFAULT_COLORS[k] !== v.toLowerCase())),
    fonts: Object.fromEntries(Object.entries(theme.fonts).filter(([k, v]) => DEFAULT_FONTS[k as keyof typeof DEFAULT_FONTS] !== v)),
  };
}

export default function AdminThemePage() {
  return (
    <AdminShell title="Theme & colours">
      <ThemeEditor />
    </AdminShell>
  );
}

function ThemeEditor() {
  const [theme, setTheme] = useState<Theme | null>(null);
  const [saved, setSaved] = useState<Theme | null>(null);
  const [loadError, setLoadError] = useState("");
  const [status, setStatus] = useState<SaveStatus>({ kind: "idle", text: "" });
  const [sample, setSample] = useState<SiteContent | null>(null);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    supabase
      .from("theme")
      .select("colors, fonts")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          setLoadError(isMissingTable(error) ? "The theme table does not exist yet. Apply the latest database migration (npm run db:push), then reload." : error.message);
          return;
        }
        const t = normalizeTheme(data);
        setTheme(t);
        setSaved(t);
      });
    fetchSiteContent(supabase)
      .then(setSample)
      .catch(() => setSample(null));
  }, []);

  const dirty = !!theme && !!saved && stableJson(theme) !== stableJson(saved);
  useUnsavedWarning(dirty);

  if (loadError) return <p className="rounded-md bg-[#fbe3de] p-4 text-sm text-[#9a3423]">{loadError}</p>;
  if (!theme || !saved) return <p className="text-mute">Loading…</p>;

  const setColor = (key: string, v: string) => setTheme({ ...theme, colors: { ...theme.colors, [key]: v } });
  const invalid = THEME_COLORS.filter((c) => !HEX_COLOR.test(theme.colors[c.key] ?? ""));
  const failing = CONTRAST_CHECKS.map((c) => ({ ...c, ratio: HEX_COLOR.test(theme.colors[c.text]) && HEX_COLOR.test(theme.colors[c.bg]) ? contrastRatio(theme.colors[c.text], theme.colors[c.bg]) : 0 })).filter((c) => c.ratio < c.min);

  async function save() {
    if (!theme) return;
    if (invalid.length) {
      setStatus({ kind: "error", text: `Fix the colour codes first: ${invalid.map((c) => c.label).join(", ")} (use #rrggbb).` });
      return;
    }
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setStatus({ kind: "saving", text: "Saving…" });
    const { data, error } = await supabase.from("theme").update(toRow(theme)).eq("id", 1).select("colors, fonts");
    if (error || !data || data.length !== 1) {
      setStatus({ kind: "error", text: `Couldn't save: ${error?.message ?? "the database did not confirm the change."}` });
      return;
    }
    const stored = normalizeTheme(data[0]);
    setSaved(stored);
    setTheme(stored);
    setStatus(stableJson(stored) === stableJson(normalizeTheme(theme)) ? { kind: "ok", text: savedText() } : { kind: "warn", text: "Saved, but the database returned different values. Check the colours below." });
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="max-w-3xl text-sm text-mute">
        Colours and fonts for the whole public website. Changes show in the sample on the right straight away; Save, check the full preview, then Publish. Each colour is used in several places, described under its name.
      </p>

      <div className="grid items-start gap-5 2xl:grid-cols-[minmax(0,560px)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          {failing.length > 0 && (
            <div role="status" className="rounded-[10px] border border-[#f1d39a] bg-[#fdf6e7] p-4 text-sm">
              <strong className="font-semibold">Hard to read for some visitors:</strong>
              <ul className="mt-1.5 list-disc pl-5">
                {failing.map((f) => (
                  <li key={f.label}>
                    {f.label} (contrast {f.ratio.toFixed(1)}:1, aim for at least {f.min}:1)
                  </li>
                ))}
              </ul>
            </div>
          )}

          <section aria-labelledby="fonts-h" className="a-card flex flex-col gap-4 p-5">
            <h2 id="fonts-h" className="font-display text-2xl">
              Fonts
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="a-label">
                Headings
                <select className="a-input" value={theme.fonts.display} onChange={(e) => setTheme({ ...theme, fonts: { ...theme.fonts, display: e.target.value } })}>
                  {DISPLAY_FONTS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="a-label">
                Text
                <select className="a-input" value={theme.fonts.body} onChange={(e) => setTheme({ ...theme, fonts: { ...theme.fonts, body: e.target.value } })}>
                  {BODY_FONTS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="a-help">Fonts other than the defaults load from Google Fonts.</p>
          </section>

          {THEME_COLOR_GROUPS.map((g) => (
            <section key={g.id} aria-labelledby={`g-${g.id}`} className="a-card flex flex-col gap-1 p-5">
              <h2 id={`g-${g.id}`} className="font-display text-2xl">
                {g.title}
              </h2>
              <p className="mb-2 text-sm text-mute">{g.description}</p>
              <ul className="flex flex-col">
                {THEME_COLORS.filter((c) => c.group === g.id).map((c) => {
                  const v = theme.colors[c.key] ?? "";
                  const valid = HEX_COLOR.test(v);
                  const changed = v.toLowerCase() !== c.default;
                  return (
                    <li key={c.key} className="flex flex-wrap items-center gap-3 border-t border-line py-3 first:border-t-0">
                      <input type="color" aria-label={`${c.label}: pick colour`} value={valid ? v : c.default} onChange={(e) => setColor(c.key, e.target.value)} className="size-11 shrink-0 cursor-pointer rounded-md border border-[#cfc9bc] bg-white p-1" />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="text-sm font-medium">{c.label}</span>
                        <span className="a-help">{c.help}</span>
                      </div>
                      <input
                        type="text"
                        aria-label={`${c.label}: colour code`}
                        aria-invalid={!valid || undefined}
                        className="a-input w-28! font-mono text-sm"
                        value={v}
                        maxLength={7}
                        onChange={(e) => setColor(c.key, e.target.value.trim())}
                      />
                      <button type="button" className="a-btn" disabled={!changed} onClick={() => setColor(c.key, c.default)} title={`Default ${c.default}`}>
                        Reset
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <section aria-label="Live sample" className="a-card flex flex-col overflow-hidden 2xl:sticky 2xl:top-4">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
            <span className="text-sm font-medium">Live sample: homepage with these colours (not saved yet)</span>
            <a className="a-btn" href="/admin/preview/?path=%2F" target="_blank" rel="noopener">
              Full preview ↗
            </a>
          </div>
          <ThemeStyle theme={normalizeTheme(theme)} selector=".theme-sample" />
          <div
            className="theme-sample site-scope h-[70dvh] overflow-y-auto"
            onClickCapture={(e) => {
              if ((e.target as HTMLElement).closest("a")) {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
            onSubmitCapture={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            {sample ? <HomeView content={{ ...sample, theme: normalizeTheme(theme) }} /> : <p className="p-6 text-mute">Loading the sample…</p>}
          </div>
        </section>
      </div>

      <SaveBar
        dirty={dirty}
        status={status}
        onSave={save}
        onDiscard={() => confirm("Discard unsaved colour changes?") && setTheme(saved)}
        previewPath="/"
        livePath="/"
      >
        <button
          type="button"
          className="a-btn"
          onClick={() => confirm("Set every colour and font back to the original design? (You can still discard before saving.)") && setTheme({ colors: { ...DEFAULT_COLORS }, fonts: { ...DEFAULT_FONTS } })}
        >
          Reset all to original
        </button>
      </SaveBar>
    </div>
  );
}

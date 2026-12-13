"use client";

import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { SectionEditor } from "@/components/admin/SectionEditor";
import { PAGE_SCHEMAS, pageSchema } from "@/lib/admin/pageSchemas";
import { pageSource, type Source } from "@/lib/admin/sources";
import { PAGE_DEFAULTS, type PageKey } from "@/lib/pages";

// Stable per page, so the editor loads once.
const SOURCES: Record<string, Record<string, Source>> = Object.fromEntries(PAGE_SCHEMAS.map((p) => [p.key, { copy: pageSource(p.key) }]));
const DEFAULTS: Record<string, Record<string, Record<string, unknown>>> = Object.fromEntries(PAGE_SCHEMAS.map((p) => [p.key, { copy: PAGE_DEFAULTS[p.key as PageKey] }]));

export function PageCopyEditor({ pageKey }: { pageKey: string }) {
  const schema = pageSchema(pageKey);
  if (!schema) return null;
  const live = schema.path.includes("_first") ? schema.path.replace(/_first\/$/, "") : schema.path;
  return (
    <AdminShell title={schema.title}>
      <SectionEditor
        key={pageKey}
        sources={SOURCES[pageKey]}
        sections={schema.sections}
        defaults={DEFAULTS[pageKey]}
        previewPath={schema.path}
        livePath={live}
        intro={
          <p className="text-sm text-mute">
            {schema.description}{" "}
            <Link href="/admin/content/" className="underline">
              All website sections
            </Link>
          </p>
        }
      />
    </AdminShell>
  );
}

"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { SectionEditor } from "@/components/admin/SectionEditor";
import { HOMEPAGE_SECTIONS } from "@/lib/admin/pageSchemas";
import { pageSource, singletonSource } from "@/lib/admin/sources";
import { PAGE_DEFAULTS } from "@/lib/pages";

const SOURCES = { homepage: singletonSource("homepage"), copy: pageSource("home") };
const DEFAULTS = { copy: PAGE_DEFAULTS.home };

export default function AdminHomepagePage() {
  return (
    <AdminShell title="Homepage">
      <SectionEditor sources={SOURCES} sections={HOMEPAGE_SECTIONS} defaults={DEFAULTS} previewPath="/" livePath="/" />
    </AdminShell>
  );
}

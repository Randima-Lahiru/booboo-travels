"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { SectionEditor } from "@/components/admin/SectionEditor";
import { SETTINGS_SECTIONS } from "@/lib/admin/pageSchemas";
import { singletonSource } from "@/lib/admin/sources";

const SOURCES = { settings: singletonSource("site_settings"), admin: singletonSource("admin_settings") };

export default function AdminSettingsPage() {
  return (
    <AdminShell title="Settings">
      <SectionEditor sources={SOURCES} sections={SETTINGS_SECTIONS} previewPath="/contact/" livePath="/contact/" />
    </AdminShell>
  );
}

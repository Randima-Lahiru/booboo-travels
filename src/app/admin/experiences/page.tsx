"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { CollectionEditor } from "@/components/admin/CollectionEditor";
import { experiencesConfig } from "@/lib/admin/collections";

export default function Page() {
  return (
    <AdminShell title={experiencesConfig.title}>
      <CollectionEditor config={experiencesConfig} />
    </AdminShell>
  );
}

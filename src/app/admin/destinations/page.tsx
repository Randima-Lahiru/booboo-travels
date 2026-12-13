"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { CollectionEditor } from "@/components/admin/CollectionEditor";
import { destinationsConfig } from "@/lib/admin/collections";

export default function Page() {
  return (
    <AdminShell title={destinationsConfig.title}>
      <CollectionEditor config={destinationsConfig} />
    </AdminShell>
  );
}

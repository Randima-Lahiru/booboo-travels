"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { CollectionEditor } from "@/components/admin/CollectionEditor";
import { testimonialsConfig } from "@/lib/admin/collections";

export default function Page() {
  return (
    <AdminShell title={testimonialsConfig.title}>
      <CollectionEditor config={testimonialsConfig} />
    </AdminShell>
  );
}

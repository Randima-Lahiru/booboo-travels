"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { CollectionEditor } from "@/components/admin/CollectionEditor";
import { galleryConfig } from "@/lib/admin/collections";

export default function Page() {
  return (
    <AdminShell title={galleryConfig.title}>
      <CollectionEditor config={galleryConfig} />
    </AdminShell>
  );
}

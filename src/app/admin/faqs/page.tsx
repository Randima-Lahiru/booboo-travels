"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { CollectionEditor } from "@/components/admin/CollectionEditor";
import { faqsConfig } from "@/lib/admin/collections";

export default function Page() {
  return (
    <AdminShell title={faqsConfig.title}>
      <CollectionEditor config={faqsConfig} />
    </AdminShell>
  );
}

import { PAGE_SCHEMAS } from "@/lib/admin/pageSchemas";
import { PageCopyEditor } from "./PageCopyEditor";

// Static export: one admin screen per editable page.
export const dynamicParams = false;

export function generateStaticParams() {
  return PAGE_SCHEMAS.map((p) => ({ key: p.key }));
}

export default async function AdminPageCopy({ params }: { params: Promise<{ key: string }> }) {
  return <PageCopyEditor pageKey={(await params).key} />;
}

"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { MediaLibrary } from "@/components/admin/MediaPicker";

export default function AdminMediaPage() {
  return (
    <AdminShell title="Media library">
      <div className="a-card p-5 md:p-7">
        <MediaLibrary />
      </div>
    </AdminShell>
  );
}

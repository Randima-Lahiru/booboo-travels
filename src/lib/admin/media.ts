"use client";

import { getBrowserSupabase } from "@/lib/supabase/browser";

const BUCKET = "media";
const FOLDER = "uploads";
const MAX_SIDE = 2000;
/** Bucket limit (see the hero_video migration). */
export const MAX_VIDEO_BYTES = 20 * 1024 * 1024;
/** Above this, warn: every visitor downloads the whole video. */
export const LARGE_VIDEO_BYTES = 8 * 1024 * 1024;

export type MediaKind = "image" | "video";

export const kindOf = (url: string): MediaKind => (/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url) ? "video" : "image");

export interface MediaItem {
  name: string;
  url: string;
  kind: MediaKind;
  /** Uploaded to Storage (can be deleted) vs bundled with the site. */
  uploaded: boolean;
  size?: number;
}

/** Photos shipped in public/media (prototype photos, Wikimedia Commons). */
export const BUNDLED_MEDIA: MediaItem[] = [
  "adams-peak",
  "cultural-triangle",
  "galle-fort",
  "haputale-fog",
  "kandy-temple",
  "minneriya-elephants",
  "mirissa",
  "nine-arch-bridge",
  "secret-beach",
  "sigiriya",
  "stilt-fishermen",
  "tea-nuwara-eliya",
  "yala-leopard",
]
  .map((n): MediaItem => ({ name: `${n}.jpg`, url: `/media/${n}.jpg`, kind: "image", uploaded: false }))
  .concat([{ name: "hero-sample.mp4", url: "/media/hero-sample.mp4", kind: "video", uploaded: false }]);

function storage() {
  const supabase = getBrowserSupabase();
  if (!supabase) throw new Error("Supabase is not connected.");
  return supabase.storage.from(BUCKET);
}

/** Shrinks a photo to at most 2000 px and re-encodes it as WebP (JPEG if the browser can't). */
async function shrink(file: File): Promise<Blob> {
  if (file.type === "image/gif" || file.type === "image/svg+xml") throw new Error("Use a JPEG, PNG or WebP photo.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
  const webp = await encode("image/webp");
  if (webp && webp.type === "image/webp") return webp;
  const jpeg = await encode("image/jpeg");
  if (!jpeg) throw new Error("This browser could not process the photo.");
  return jpeg;
}

/** Videos are uploaded as they are (MP4 or WebM, up to 20 MB); photos are resized first. */
export async function uploadMedia(file: File): Promise<string> {
  const isVideo = file.type.startsWith("video/");
  if (isVideo && !["video/mp4", "video/webm"].includes(file.type)) throw new Error("Use an MP4 or WebM video.");
  if (isVideo && file.size > MAX_VIDEO_BYTES) throw new Error(`The video is ${(file.size / 1048576).toFixed(1)} MB; the limit is 20 MB. Shorten or compress it first (10–20 seconds, no sound, 1280–1920 px wide).`);
  const blob: Blob = isVideo ? file : await shrink(file);
  const ext = isVideo ? (file.type === "video/webm" ? "webm" : "mp4") : blob.type === "image/webp" ? "webp" : "jpg";
  const base = file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const path = `${FOLDER}/${Date.now().toString(36)}-${base || "photo"}.${ext}`;
  const { error } = await storage().upload(path, blob, { contentType: isVideo ? file.type : blob.type, cacheControl: "31536000", upsert: false });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return storage().getPublicUrl(path).data.publicUrl;
}

export async function listUploadedMedia(): Promise<MediaItem[]> {
  const { data, error } = await storage().list(FOLDER, { limit: 1000, sortBy: { column: "created_at", order: "desc" } });
  if (error) throw new Error(error.message);
  return (data ?? [])
    .filter((f) => f.id && !f.name.startsWith("."))
    .map((f) => ({
      name: f.name,
      url: storage().getPublicUrl(`${FOLDER}/${f.name}`).data.publicUrl,
      kind: kindOf(f.name),
      uploaded: true,
      size: (f.metadata as { size?: number } | null)?.size,
    }));
}

export async function deleteUploadedMedia(name: string): Promise<void> {
  const { data, error } = await storage().remove([`${FOLDER}/${name}`]);
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("The photo was not deleted (no permission or already gone).");
}

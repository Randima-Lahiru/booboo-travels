"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { BUNDLED_MEDIA, LARGE_VIDEO_BYTES, deleteUploadedMedia, listUploadedMedia, uploadMedia, type MediaItem, type MediaKind } from "@/lib/admin/media";

const ACCEPT: Record<MediaKind, string> = { image: "image/jpeg,image/png,image/webp", video: "video/mp4,video/webm" };

/** Small muted, looping preview of a video. */
function VideoThumb({ src, className }: { src: string; className: string }) {
  return <video src={src} className={className} muted loop playsInline autoPlay preload="metadata" aria-label="Video preview" />;
}

/**
 * Photo or video field: preview, URL, upload (photos are resized to WebP,
 * videos uploaded as they are) and pick from the library.
 */
export function MediaInput({ id, kind = "image", value, onChange, invalid }: { id: string; kind?: MediaKind; value: string; onChange: (v: string) => void; invalid?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [library, setLibrary] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    setWarning(
      kind === "video" && file.size > LARGE_VIDEO_BYTES
        ? `This video is ${(file.size / 1048576).toFixed(1)} MB. It works, but a smaller file (under 8 MB) loads faster and uses less of the free plan's monthly download allowance.`
        : "",
    );
    try {
      onChange(await uploadMedia(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start">
      <div className="flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-stone sm:w-40">
        {value && kind === "video" ? (
          <VideoThumb key={value} src={value} className="size-full object-cover" />
        ) : value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="Current photo" className="size-full object-cover" />
        ) : (
          <span className="text-xs text-mute">{kind === "video" ? "No video" : "No photo"}</span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <input id={id} type="text" inputMode="url" className="a-input" value={value} placeholder={kind === "video" ? "/media/video.mp4 or https://…" : "/media/photo.jpg or https://…"} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid || undefined} />
        <div className="flex flex-wrap gap-2">
          <input ref={fileRef} type="file" accept={ACCEPT[kind]} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => onFile(e.target.files?.[0])} />
          <button type="button" className="a-btn" disabled={busy} onClick={() => fileRef.current?.click()}>
            {busy ? "Uploading…" : kind === "video" ? "Upload video" : "Upload photo"}
          </button>
          <button type="button" className="a-btn" onClick={() => setLibrary(true)}>
            Choose from library
          </button>
          {value && (
            <button type="button" className="a-btn a-btn-danger" onClick={() => onChange("")}>
              Remove
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="text-xs text-[#9a3423]">
            {error}
          </p>
        )}
        {warning && !error && <p className="text-xs text-gold-text">{warning}</p>}
      </div>
      {library && (
        <MediaLibrary
          kind={kind}
          onClose={() => setLibrary(false)}
          onPick={(url) => {
            onChange(url);
            setLibrary(false);
          }}
        />
      )}
    </div>
  );
}

/** Dialog listing uploaded and bundled photos/videos. Also used on its own to manage uploads. */
export function MediaLibrary({ kind, onClose, onPick }: { kind?: MediaKind; onClose?: () => void; onPick?: (url: string) => void }) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      setItems(await listUploadedMedia());
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not list photos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load
    load();
  }, [load]);

  useEffect(() => {
    if (!onClose) return;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function onUpload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError("");
    try {
      for (const f of Array.from(files)) await uploadMedia(f);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function onDelete(item: MediaItem) {
    if (!confirm(`Delete ${item.name}?\n\nAny page still using this photo will show an empty space. This cannot be undone.`)) return;
    try {
      await deleteUploadedMedia(item.name);
      setItems((xs) => xs.filter((x) => x.name !== item.name));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete.");
    }
  }

  const body = (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-mute">
          {kind !== "video" && "Photos are resized to at most 2000 px and saved as WebP before upload. "}
          {kind !== "image" && "Videos: MP4 or WebM, up to 20 MB (under 8 MB is best), no sound needed."}
        </p>
        <label className="a-btn a-btn-primary cursor-pointer">
          {uploading ? "Uploading…" : kind === "video" ? "Upload videos" : kind === "image" ? "Upload photos" : "Upload photos or videos"}
          <input type="file" multiple accept={kind ? ACCEPT[kind] : `${ACCEPT.image},${ACCEPT.video}`} className="sr-only" disabled={uploading} onChange={(e) => onUpload(e.target.files)} />
        </label>
      </div>
      {error && (
        <p role="alert" className="rounded-md bg-[#fbe3de] p-3 text-sm text-[#9a3423]">
          {error}
        </p>
      )}
      <MediaGrid title="Uploaded" items={items.filter((m) => !kind || m.kind === kind)} empty={loading ? "Loading…" : "No uploads yet."} onPick={onPick} onDelete={onDelete} />
      <MediaGrid title="Included with the website" items={BUNDLED_MEDIA.filter((m) => !kind || m.kind === kind)} onPick={onPick} />
    </div>
  );

  if (!onClose) return body;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={titleId} className="a-card flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden outline-none">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2 id={titleId} className="font-display text-2xl">
            Media library
          </h2>
          <button type="button" className="a-btn" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="overflow-y-auto p-5">{body}</div>
      </div>
    </div>
  );
}

function MediaGrid({ title, items, empty, onPick, onDelete }: { title: string; items: MediaItem[]; empty?: string; onPick?: (url: string) => void; onDelete?: (i: MediaItem) => void }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-mute">{empty}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {items.map((m) => (
            <li key={m.url} className="flex flex-col gap-1.5 rounded-md border border-line p-2">
              {m.kind === "video" ? (
                <VideoThumb src={m.url} className="aspect-[4/3] w-full rounded object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.url} alt={m.name} loading="lazy" className="aspect-[4/3] w-full rounded object-cover" />
              )}
              <span className="truncate text-xs text-mute" title={m.name}>
                {m.name}
              </span>
              <div className="flex gap-1.5">
                {onPick && (
                  <button type="button" className="a-btn flex-1" onClick={() => onPick(m.url)}>
                    Use
                  </button>
                )}
                {!onPick && (
                  <button type="button" className="a-btn flex-1" onClick={() => navigator.clipboard?.writeText(m.url)}>
                    Copy URL
                  </button>
                )}
                {m.uploaded && onDelete && (
                  <button type="button" className="a-btn a-btn-danger a-btn-icon" aria-label={`Delete ${m.name}`} title="Delete" onClick={() => onDelete(m)}>
                    ✕
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type Props = {
  image: string | null;
  imageAlt: string;
  /** Optional MP4/WebM background video. */
  video?: string | null;
  /** Classes for the photo and the video (both fill the banner). */
  className?: string;
};

/** Visitor prefers reduced motion, or has data saver on: don't start the video by itself. */
function subscribe(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getCalm = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
const getCalmServer = () => true; // the prerendered HTML has only the photo

/**
 * Banner background: a photo, or a muted looping video with the photo as its
 * poster and fallback. The photo is always in the HTML (fast first paint, no-JS,
 * search engines); the video fades in once it actually plays.
 * A pause button is shown while a video is present (WCAG 2.2.2).
 */
export function HeroMedia({ image, imageAlt, video, className = "absolute inset-0 size-full object-cover" }: Props) {
  const calm = useSyncExternalStore(subscribe, getCalm, getCalmServer);
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [userChoice, setUserChoice] = useState<"play" | "pause" | null>(null);
  const [failed, setFailed] = useState(false);

  // Load the video unless the visitor prefers calm (then only after they press Play).
  const showVideo = !!video && !failed && (userChoice !== null || !calm);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // React sets `muted` only as a property; iOS Safari also wants the attribute to autoplay.
    el.muted = true;
    el.defaultMuted = true;
    el.setAttribute("muted", "");
    if (userChoice === "pause") el.pause();
    else if (userChoice === "play" || !calm) el.play().catch(() => setPlaying(false));
  }, [userChoice, calm, showVideo]);

  return (
    <>
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={imageAlt} className={className} fetchPriority="high" />
      )}
      {video && showVideo && (
        <video
          ref={ref}
          key={video}
          src={video}
          className={`${className} transition-opacity duration-1000 ${started ? "opacity-100" : "opacity-0"}`}
          poster={image ?? undefined}
          muted
          loop
          playsInline
          autoPlay={!calm}
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          onPlaying={() => {
            setPlaying(true);
            setStarted(true);
          }}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
        />
      )}
      {video && !failed && (
        <button
          type="button"
          onClick={() => setUserChoice(playing ? "pause" : "play")}
          aria-label={playing ? "Pause background video" : "Play background video"}
          title={playing ? "Pause video" : "Play video"}
          className="absolute top-28 right-5 z-10 flex size-11 items-center justify-center rounded-full border border-on-dark/50 bg-ink/40 text-on-dark backdrop-blur-sm transition-colors hover:bg-ink/70 md:top-32 md:right-10"
        >
          <svg viewBox="0 0 24 24" className="size-4.5" fill="currentColor" aria-hidden="true">
            {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l10.5-6.5z" />}
          </svg>
        </button>
      )}
    </>
  );
}

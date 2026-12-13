"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Testimonial } from "@/lib/types";

const AUTO_ADVANCE_MS = 6000;

/** prefers-reduced-motion as a hook (no setState in effects). */
function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getReducedMotionServer = () => false;

function initials(name: string) {
  const words = name.split(/\s+/).filter((w) => /^\p{L}/u.test(w) && !/^the$/i.test(w));
  return words
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

function GuestAvatar({ review }: { review: Testimonial }) {
  const ring = "size-16 shrink-0 rounded-full ring-2 ring-gold ring-offset-[3px] ring-offset-porcelain md:size-[72px]";
  if (review.guest_photo_url) {
    // Name is printed right next to the photo, so the image itself is decorative.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={review.guest_photo_url} alt="" loading="lazy" className={`${ring} object-cover`} />;
  }
  return (
    <span aria-hidden="true" className={`${ring} flex items-center justify-center bg-ink font-display text-xl text-gold-on-dark`}>
      {initials(review.guest_name)}
    </span>
  );
}

/**
 * Guest reviews as a horizontal carousel that advances on its own.
 * Auto-advance pauses on hover, keyboard focus, touch, when the tab is hidden,
 * with the pause button, and is off for users who prefer reduced motion.
 */
export function ReviewCarousel({ reviews }: { reviews: Testimonial[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, getReducedMotionServer);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const [current, setCurrent] = useState(0);
  const [timerKey, setTimerKey] = useState(0); // bump to restart the countdown after manual navigation

  const autoPlaying = !userPaused && !reducedMotion && overflows;
  const running = autoPlaying && !hovered && !focused;

  /** Width of one card plus the gap, i.e. one step. */
  const stepSize = useCallback(() => {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    if (!track || !first) return 0;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return first.offsetWidth + gap;
  }, []);

  const go = useCallback(
    (direction: 1 | -1) => {
      const track = trackRef.current;
      const step = stepSize();
      if (!track || !step) return;
      const max = track.scrollWidth - track.clientWidth;
      const behavior: ScrollBehavior = reducedMotion ? "auto" : "smooth";
      if (direction === 1 && track.scrollLeft >= max - 4) {
        track.scrollTo({ left: 0, behavior }); // loop back to the first review
      } else if (direction === -1 && track.scrollLeft <= 4) {
        track.scrollTo({ left: max, behavior });
      } else {
        track.scrollBy({ left: direction * step, behavior });
      }
    },
    [reducedMotion, stepSize],
  );

  // Track whether there is anything to scroll, and which card is first in view.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => setOverflows(track.scrollWidth - track.clientWidth > 4);
    const onScroll = () => {
      const step = stepSize();
      if (!step) return;
      const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
      setCurrent(atEnd ? reviews.length - 1 : Math.min(reviews.length - 1, Math.round(track.scrollLeft / step)));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      track.removeEventListener("scroll", onScroll);
    };
  }, [reviews.length, stepSize]);

  // Auto-advance.
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      if (!document.hidden) go(1);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [running, go, timerKey]);

  function manual(direction: 1 | -1) {
    go(direction);
    setTimerKey((k) => k + 1);
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Guest reviews"
      className="flex flex-col gap-8"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <ul
        ref={trackRef}
        aria-live={running ? "off" : "polite"}
        onTouchStart={() => setTimerKey((k) => k + 1)}
        className="-mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] md:mx-0 md:scroll-px-0 md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {reviews.map((r, i) => (
          <li
            key={r.id ?? r.guest_name}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${reviews.length}`}
            className="shrink-0 basis-[86%] snap-start sm:basis-[calc((100%-1.5rem)/2)]"
          >
            <figure className="flex h-full flex-col gap-6 bg-porcelain p-7 md:p-9">
              <figcaption className="flex items-center gap-4">
                <GuestAvatar review={r} />
                <span className="flex min-w-0 flex-col">
                  <span className="font-medium">{r.guest_name}</span>
                  <span className="text-sm text-mute">{r.guest_detail}</span>
                </span>
              </figcaption>
              <blockquote className="font-display text-xl leading-snug md:text-2xl">“{r.quote}”</blockquote>
              {r.is_sample && (
                <span className="mt-auto self-start bg-ink px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] text-porcelain">
                  Sample review
                </span>
              )}
            </figure>
          </li>
        ))}
      </ul>

      {overflows && (
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm tabular-nums text-mute" aria-hidden="true">
            {String(current + 1).padStart(2, "0")} / {String(reviews.length).padStart(2, "0")}
          </p>
          <div className="flex items-center gap-2">
            <CarouselButton label="Previous review" onClick={() => manual(-1)}>
              <path d="M15 5l-7 7 7 7" />
            </CarouselButton>
            {!reducedMotion && (
              <CarouselButton
                label={userPaused ? "Play reviews automatically" : "Pause automatic scrolling"}
                onClick={() => setUserPaused((p) => !p)}
              >
                {userPaused ? <path d="M8 5l11 7-11 7z" /> : <path d="M9 5v14M15 5v14" />}
              </CarouselButton>
            )}
            <CarouselButton label="Next review" onClick={() => manual(1)}>
              <path d="M9 5l7 7-7 7" />
            </CarouselButton>
          </div>
        </div>
      )}
    </div>
  );
}

function CarouselButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-full border border-ink/30 text-ink transition-colors hover:bg-ink hover:text-porcelain focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}

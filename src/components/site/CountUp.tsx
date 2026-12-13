"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * A number that counts up from 0 when it scrolls into view.
 * The final value is in the HTML (search engines, no-JS); screen readers get
 * only the final value. Skipped for users who prefer reduced motion.
 */
export function CountUp({ value, suffix = "", durationMs = 1400 }: { value: number; suffix?: string; durationMs?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  // Layout effect: reset to 0 before the first paint so the final number never flashes.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || value <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const show = (n: number) => {
      el.textContent = `${n}${suffix}`;
    };
    let raf = 0;
    const animate = () => {
      let start = 0;
      const tick = (now: number) => {
        if (!start) start = now;
        const progress = Math.min(1, (now - start) / durationMs);
        show(Math.round((1 - (1 - progress) ** 3) * value)); // ease-out
        if (progress < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    show(0);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          animate();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      show(value);
    };
  }, [value, suffix, durationMs]);

  return (
    <>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {`${value}${suffix}`}
      </span>
      <span className="sr-only">{`${value}${suffix}`}</span>
    </>
  );
}

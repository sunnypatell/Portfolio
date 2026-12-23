"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// public firestore counter shared with the ats screener; firebase web key stays in env, not source.
const KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
const COUNTER_URL = KEY
  ? `https://firestore.googleapis.com/v1/projects/ats-screener-app/databases/default/documents/stats/public?key=${KEY}`
  : null;

// one locale on server and client, matching the english copy around it
const format = (n: number) => n.toLocaleString("en-US");

// next reuses the subtree across [slug] params, so the path key replays the count per page
export function LiveUserCount({ fallback }: { fallback: string }) {
  return <Counter key={usePathname()} fallback={fallback} />;
}

function Counter({ fallback }: { fallback: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [target, setTarget] = useState<number | null>(null);
  const [failed, setFailed] = useState(!COUNTER_URL);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!COUNTER_URL) return;
    const ac = new AbortController();
    fetch(COUNTER_URL, { signal: ac.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`counter ${r.status}`))))
      .then((j) => {
        const n = Number(j?.fields?.userCount?.integerValue);
        if (Number.isFinite(n) && n > 0) setTarget(n);
        else setFailed(true);
      })
      .catch(() => {
        if (!ac.signal.aborted) setFailed(true);
      });
    return () => ac.abort();
  }, []);

  // count up once the value is in and the element is on screen, whichever comes last
  useEffect(() => {
    const el = ref.current;
    if (target == null || !el) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const duration = still ? 0 : 2500;
        const start = performance.now();
        const tick = (now: number) => {
          const progress = duration ? Math.min(Math.max(now - start, 0) / duration, 1) : 1;
          const eased = progress === 1 ? 1 : 1 - Math.pow(2, -12 * progress); // easeOutExpo
          setDisplay(Math.floor(eased * target));
          if (progress < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target]);

  const shown = failed ? fallback : format(display);
  // tabular figures, so the fallback's digits already hold the width the live count will need
  const reserve = target != null ? format(target) : failed ? fallback : fallback.replace(/\D+$/, "");

  return (
    <span
      ref={ref}
      className="relative inline-block [font-variant-numeric:tabular-nums]"
    >
      <span className="select-none opacity-0 noscript:opacity-100">{reserve}</span>
      {/* drawn from an attribute so the page text only ever holds the real figure */}
      <span
        aria-hidden
        data-count={shown}
        className="absolute inset-0 before:content-[attr(data-count)] noscript:hidden"
      />
    </span>
  );
}

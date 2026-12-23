"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useBrowserValue } from "@/lib/hooks";

gsap.registerPlugin(SplitText, ScrollTrigger);

type Props = {
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  className?: string;
  children: React.ReactNode;
  stagger?: number;
  start?: string;
};

// on a slow load the server html is readable long before this script runs
function readAlready() {
  const [paint] = performance.getEntriesByName("first-contentful-paint");
  return paint !== undefined && performance.now() - paint.startTime > 600;
}

// per-line mask reveal: lines rise from behind a clip edge, staggered.
// font-aware (waits for fonts) and reduced-motion safe.
export function RevealText({
  as = "p",
  className,
  children,
  stagger = 0.08,
  start = "top 85%",
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const hydrating = useBrowserValue(() => false, true);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      let split: SplitText | undefined;
      let gone = false;
      const run = () => {
        if (gone) return; // the visitor left while fonts were loading
        if (hydrating && readAlready()) return; // never hide text someone may be reading
        split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          linesClass: "reveal-line",
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              opacity: 0,
              duration: 0.9,
              ease: "power3.out",
              stagger,
              scrollTrigger: { trigger: el, start, once: true },
            }),
        });
      };

      if (document.fonts?.status === "loaded") run();
      else document.fonts.ready.then(run);

      return () => {
        gone = true;
        split?.revert();
      };
    },
    { scope: ref }
  );

  return React.createElement(as, { ref, className }, children);
}

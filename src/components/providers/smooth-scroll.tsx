"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "@/lib/hooks";

gsap.registerPlugin(ScrollTrigger);

// one raf loop: gsap's ticker drives lenis so scroll-scrubbed motion and the page stay in sync
function LenisTicker() {
  const lenis = useLenis(ScrollTrigger.update);
  useEffect(() => {
    if (!lenis) return;
    const update = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, [lenis]);
  return null;
}

// a sibling of the page, not a wrapper, so turning lenis off never remounts the tree
export function SmoothScroll() {
  if (usePrefersReducedMotion()) return null;
  return (
    <ReactLenis root options={{ autoRaf: false, lerp: 0.1, anchors: true }}>
      <LenisTicker />
    </ReactLenis>
  );
}

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/hooks";

// fine-pointer-only cursor: instant dot + lagging ring that grows over interactive targets
export function CustomCursor() {
  // forced colors would paint the dot in the page color, so those users keep the os pointer
  const fine = useMediaQuery("(pointer: fine) and (forced-colors: none)");
  const reduced = usePrefersReducedMotion();
  const enabled = fine && !reduced;
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  // runs only after the elements actually mount (enabled flips -> they render)
  useEffect(() => {
    if (!enabled || !dot.current || !ring.current) return;

    const parts = [dot.current, ring.current];
    gsap.set(parts, { xPercent: -50, yPercent: -50, visibility: "hidden" });
    const dx = gsap.quickTo(dot.current, "x", { duration: 0.12, ease: "power3" });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.12, ease: "power3" });
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.4, ease: "power3" });
    const ry = gsap.quickTo(ring.current, "y", { duration: 0.4, ease: "power3" });

    // the pointer's position is unknown until it moves, so appear there instead of flying in
    let shown = false;
    const move = ({ clientX: x, clientY: y }: PointerEvent) => {
      if (!shown) {
        shown = true;
        document.documentElement.classList.add("cursor-active");
        gsap.set(parts, { visibility: "visible" });
        dx(x, x);
        dy(y, y);
        rx(x, x);
        ry(y, y);
        return;
      }
      dx(x);
      dy(y);
      rx(x);
      ry(y);
    };
    const over = (e: PointerEvent) => {
      const hit = (e.target as Element)?.closest?.("a,button,[data-cursor]");
      gsap.to(ring.current, {
        scale: hit ? 1.8 : 1,
        opacity: hit ? 1 : 0.55,
        duration: 0.3,
        ease: "power3.out",
      });
    };

    // the next move reappears wherever the pointer comes back in
    const leave = () => {
      shown = false;
      gsap.set(parts, { visibility: "hidden" });
    };

    const root = document.documentElement;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    root.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      root.removeEventListener("pointerleave", leave);
      root.classList.remove("cursor-active");
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden />
      <div ref={dot} className="cursor-dot" aria-hidden />
    </>
  );
}

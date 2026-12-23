"use client";

import { useEffect, useRef } from "react";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
};

// shared scroll-reveal: fades and rises once on entry, fades only under reduced motion
export function Reveal({ children, className, delay = 0, y = 18 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let animation: Animation | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        animation = el.animate(
          { opacity: [0, 1], ...(!still && { transform: [`translateY(${y}px)`, "none"] }) },
          {
            duration: 700,
            delay: delay * 1000,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "backwards",
          }
        );
        el.style.opacity = "1";
        el.style.transform = "none";
      },
      { rootMargin: "-12% 0px" }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      animation?.cancel();
    };
  }, [delay, y]);

  return (
    <div
      ref={ref}
      data-reveal
      className={className}
      style={{ opacity: 0, transform: `translateY(${y}px)` }}
    >
      {children}
    </div>
  );
}

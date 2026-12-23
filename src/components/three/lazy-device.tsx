"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useBrowserValue } from "@/lib/hooks";

// chunk only loads when rendered, so low-power devices never download three
const PcScene = dynamic(() => import("./pc-scene"), { ssr: false });

// the poster is just a fallback now: genuinely weak hardware here, plus a webgl/chunk
// load failure via the boundary below. every capable device gets the live spinning 3d,
// reduced-motion included (intentional: the hero spin is the brand, by owner's call).
function heroMode() {
  return (navigator.hardwareConcurrency ?? 8) <= 2 ? "static" : "3d";
}

// if the 3d chunk or webgl context fails, show the poster instead of crashing the hero
class SceneBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

// reserved-height parent + absolute fill so mounting the canvas never shifts layout
export function LazyDevice({ poster }: { poster: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const mode = useBrowserValue<"loading" | "static" | "3d">(heroMode, "loading");
  const [show, setShow] = useState(false);
  const [active, setActive] = useState(true);
  // phones drop webgl contexts in the background: rebuild once, then settle for the poster
  const [losses, setLosses] = useState(0);
  const onLost = useCallback(() => setLosses((n) => n + 1), []);

  useEffect(() => {
    if (mode !== "3d" || !ref.current) return;
    const el = ref.current;
    let inView = false;
    const recompute = () => setActive(inView && !document.hidden);
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (entry.isIntersecting) setShow(true);
        recompute();
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    document.addEventListener("visibilitychange", recompute);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", recompute);
    };
  }, [mode]);

  // cover, not contain: the live camera also scales with height
  const posterImg = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={poster}
      alt="A 3D render of Sunny's desktop rig"
      className="h-full w-full object-cover"
    />
  );

  return (
    <div ref={ref} className="absolute inset-0">
      {(mode === "static" || losses > 1) && posterImg}
      {mode === "3d" && show && losses < 2 && (
        <SceneBoundary fallback={posterImg}>
          <PcScene key={losses} active={active} onLost={onLost} />
        </SceneBoundary>
      )}
    </div>
  );
}

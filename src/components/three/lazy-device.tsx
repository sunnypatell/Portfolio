"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useBrowserValue } from "@/lib/hooks";

// chunk only loads when rendered, so low-power devices never download three
const PcScene = dynamic(() => import("./pc-scene"), { ssr: false });

// reduced motion still gets the spinning 3d: it is the brand, by owner's call
const capable = () => (navigator.hardwareConcurrency ?? 8) > 2;

// a failed chunk, model or webgl context leaves the poster up instead of crashing the hero
class SceneBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.onError();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

// reserved-height parent + absolute fill so mounting the canvas never shifts layout
export function LazyDevice({ poster }: { poster: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const enabled = useBrowserValue(capable, false);
  const [show, setShow] = useState(false);
  const [active, setActive] = useState(true);
  const [live, setLive] = useState(false);
  // phones drop webgl contexts in the background: rebuild once, then settle for the poster
  const [losses, setLosses] = useState(0);
  const onLive = useCallback(() => setLive(true), []);
  const onLost = useCallback(() => {
    setLive(false);
    setLosses((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!enabled || !ref.current) return;
    const el = ref.current;
    let inView = false;
    const recompute = () => setActive(inView && !document.hidden);
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.at(-1)?.isIntersecting ?? false;
        if (inView) setShow(true);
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
  }, [enabled]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label="A 3D render of Sunny's desktop rig"
      className="absolute inset-0"
    >
      {/* the scene's first frame in the same pose and framing, so the handoff is invisible */}
      {!live && (
        <Image
          src={poster}
          alt=""
          width={1440}
          height={1440}
          sizes="(min-width: 1024px) 80vh, 47vh"
          quality={90}
          loading="eager"
          className="absolute left-1/2 h-full w-auto max-w-none -translate-x-1/2 max-lg:scale-[1.17]"
        />
      )}
      {enabled && show && losses < 2 && (
        <SceneBoundary onError={onLost}>
          <PcScene key={losses} active={active} live={live} onLive={onLive} onLost={onLost} />
        </SceneBoundary>
      )}
    </div>
  );
}

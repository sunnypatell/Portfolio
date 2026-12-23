"use client";

import { useCallback, useEffect, useSyncExternalStore, type RefObject } from "react";

export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", notify);
      return () => mql.removeEventListener("change", notify);
    },
    [query]
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}

export function usePrefersReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

const subscribeNever = () => () => {};

// a browser-only constant; the server value covers hydration, so markup always matches
export function useBrowserValue<T extends string | number | boolean>(read: () => T, server: T) {
  return useSyncExternalStore(subscribeNever, read, () => server);
}

// overflow locks drop the styled scrollbar and shift layout, so stop wheel + touch at the overlay
export function useScrollBlock(ref: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    const block = (e: Event) => {
      if (!(e.target as Element).closest?.("[data-overlay-scroll]")) e.preventDefault();
    };
    el.addEventListener("wheel", block, { passive: false });
    el.addEventListener("touchmove", block, { passive: false });
    return () => {
      el.removeEventListener("wheel", block);
      el.removeEventListener("touchmove", block);
    };
  }, [ref, active]);
}

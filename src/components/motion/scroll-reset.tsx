"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";

// a route change starts at the top; the first load keeps wherever the browser landed (#:~:text links)
export function ScrollResetOnRoute() {
  const pathname = usePathname();
  const lenis = useLenis();
  const last = useRef(pathname);
  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [pathname, lenis]);
  return null;
}

"use client";

import { usePathname } from "next/navigation";

// next only remounts this when the first path segment changes, so the key plays page-enter on every route.
// also the skip-link target + main landmark.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <main
      key={usePathname()}
      id="main-content"
      tabIndex={-1}
      className="page-enter min-h-dvh scroll-mt-24 outline-none"
    >
      {children}
    </main>
  );
}

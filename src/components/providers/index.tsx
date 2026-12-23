"use client";

import { SmoothScroll } from "./smooth-scroll";
import { CustomCursor } from "@/components/motion/custom-cursor";
import { ScrollResetOnRoute } from "@/components/motion/scroll-reset";
import { CommandPalette } from "@/components/ui/command-palette";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <ScrollResetOnRoute />
      <CustomCursor />
      {children}
      <CommandPalette />
    </>
  );
}

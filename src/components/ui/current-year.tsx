"use client";

import { useBrowserValue } from "@/lib/hooks";

// static html keeps the build's year, so the browser corrects it after new year
export function CurrentYear({ built }: { built: number }) {
  return useBrowserValue(() => new Date().getFullYear(), built);
}

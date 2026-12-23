import type { Metadata } from "next";
import { ogImage } from "@/content/site";

// next replaces openGraph wholesale per segment, so an override spreads this base.
// title and description fall through from the page, and "./" resolves to the page's own url.
export const openGraph = {
  type: "website",
  url: "./",
  locale: "en_US",
  siteName: "Sunny Patel",
  images: [ogImage],
} satisfies Metadata["openGraph"];

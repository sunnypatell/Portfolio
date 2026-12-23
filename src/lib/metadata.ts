import type { Metadata } from "next";
import { ogImage } from "@/content/site";

// next replaces openGraph wholesale per segment, so an override has to spread this base
export const openGraph = {
  type: "website",
  url: "./",
  locale: "en_US",
  siteName: "Sunny Patel",
  images: [ogImage],
} satisfies Metadata["openGraph"];

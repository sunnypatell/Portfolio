import type { MetadataRoute } from "next";
import { projects, siteUrl } from "@/content/site";

const routes = ["", "/projects", "/work", "/research", "/about", "/resume", "/contact"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [...routes, ...projects.map((p) => `/projects/${p.slug}`)].map((path) => ({
    url: `${siteUrl}${path}`,
  }));
}

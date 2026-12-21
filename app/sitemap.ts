import type { MetadataRoute } from "next";

import { HAZEL_JOURNAL, HAZEL_PATHS } from "@/lib/hazel-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

  const pages: MetadataRoute.Sitemap = HAZEL_PATHS.map((path) => ({
    url: `${baseUrl}${path.href === "/" ? "" : path.href}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: path.href === "/" ? 1 : 0.8,
  }));

  const articles: MetadataRoute.Sitemap = HAZEL_JOURNAL.map((article) => ({
    url: `${baseUrl}/beauty-journal/${article.id}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...pages, ...articles];
}

import type { MetadataRoute } from "next";

// Date of the last real content change. Bump it when the site changes, so
// search engines see a stable lastmod instead of the time of each request.
const LAST_UPDATED = new Date("2026-12-09");

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://qroute.saaryan.com";

  return [
    {
      url: `${baseUrl}/`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: LAST_UPDATED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: LAST_UPDATED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/llms.txt`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/llms-full.txt`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}

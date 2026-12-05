import type { MetadataRoute } from "next";
import { projects } from "@/data/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-06T03:00:00Z");

  return [
    {
      url: "https://deepeshgupta.dev/",
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    ...projects.map((project) => ({
      url: `https://deepeshgupta.dev/work/${project.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
    {
      url: "https://deepeshgupta.dev/resume",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: "https://deepeshgupta.dev/recalla/",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://deepeshgupta.dev/recalla/releases.html",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: "https://deepeshgupta.dev/vantage/",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];
}

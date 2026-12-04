import type { MetadataRoute } from "next";
import { CATEGORY_HUBS, getAllJobs, QUALIFICATION_HUBS, SITE_URL } from "@/lib/jobs";
import { INDIAN_STATES } from "@/lib/states";

export const dynamic = "force-static";

function safeLastModified(raw: string | undefined, fallback: Date): Date {
  if (!raw) return fallback;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const jobs = getAllJobs();
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/states`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...CATEGORY_HUBS.map((hub) => ({
      url: `${SITE_URL}/category/${hub.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    ...QUALIFICATION_HUBS.map((hub) => ({
      url: `${SITE_URL}/qualification/${hub.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.85,
    })),
    ...INDIAN_STATES.map((st) => ({
      url: `${SITE_URL}/states/${st.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.85,
    })),
    ...jobs.map((job) => ({
      url: `${SITE_URL}/jobs/${job.slug}`,
      lastModified: safeLastModified(job.updatedDate || job.postDate, now),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];

  return entries;
}

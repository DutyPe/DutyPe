import type { MetadataRoute } from "next";

import { CAREER_GUIDES } from "@/lib/guides";
import { SITE_URL } from "@/lib/public-site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const canonicalRoutes = [
    "",
    "/about",
    "/guides",
    ...CAREER_GUIDES.map((guide) => `/guides/${guide.slug}`),
    "/employer",
    "/safety",
    "/contact",
    "/faq",
    "/privacy",
    "/terms",
    "/refund",
  ];

  const routes = [...new Set(canonicalRoutes)];

  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    changeFrequency:
      route === "" || route === "/guides"
        ? "weekly"
        : route === "/privacy" || route === "/terms" || route === "/refund"
          ? "yearly"
          : "monthly",
    priority:
      route === ""
        ? 1
        : route === "/guides" || route.startsWith("/guides/") || route === "/about"
          ? 0.9
          : 0.7,
  }));
}

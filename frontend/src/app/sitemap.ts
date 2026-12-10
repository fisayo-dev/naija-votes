import type { MetadataRoute } from "next";
import { siteConfig } from "@/configs/site";
import { allElectionIds } from "@/services/elections";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteConfig.url, changeFrequency: "weekly", priority: 1 },
    { url: `${siteConfig.url}/elections`, changeFrequency: "weekly", priority: 0.9 },
    ...allElectionIds().map((id) => ({
      url: `${siteConfig.url}/elections/${id}`,
      changeFrequency: "hourly" as const,
      priority: id.startsWith("presidential") ? 0.9 : 0.7,
    })),
  ];
}

import type { MetadataRoute } from "next";
import { siteConfig } from "@/configs/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/vote", "/profile", "/api/", "/login", "/signup"] },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}

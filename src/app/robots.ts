import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/mascot-preview"] }],
    sitemap: `${profile.siteUrl}/sitemap.xml`,
  };
}

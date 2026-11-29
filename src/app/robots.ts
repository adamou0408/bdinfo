import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";

// The internal tool and APIs are not for search engines.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/login", "/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

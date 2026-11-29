import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";
import { getAllNotes } from "@/content/notes";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = ["/", "/portfolio", "/notes", "/privacy"].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "/notes" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.6,
  }));
  const notes: MetadataRoute.Sitemap = getAllNotes().map((n) => ({
    url: `${SITE_URL}/notes/${n.slug}`,
    lastModified: n.date,
    changeFrequency: "yearly",
    priority: 0.5,
  }));
  return [...pages, ...notes];
}

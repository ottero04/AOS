import type { MetadataRoute } from "next"
import { SITE } from "@/lib/site"
import { getPublishedProjects } from "@/lib/projects"

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getPublishedProjects().catch(() => [])
  return [
    { url: `${SITE.url}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/proyectos`, changeFrequency: "weekly", priority: 0.7 },
    ...projects.map((p) => ({
      url: `${SITE.url}/proyectos/${p.id}`,
      lastModified: new Date(p.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ]
}

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/supabase/env";
import { getAllSlugs } from "@/lib/data";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statics = ["", "/about", "/products", "/maintenance", "/services", "/warranty", "/projects", "/contact"];
  const { products, projects, brands } = await getAllSlugs();
  const entry = (path: string, lastModified?: string | null, priority = 0.7): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}/ar${path}`,
    lastModified: lastModified ? new Date(lastModified) : new Date(),
    priority,
    alternates: { languages: { ar: `${SITE_URL}/ar${path}`, en: `${SITE_URL}/en${path}` } },
  });
  return [
    ...statics.map((p) => entry(p, null, p === "" ? 1 : 0.8)),
    ...statics.map((p) => ({ ...entry(p, null, 0.6), url: `${SITE_URL}/en${p}` })),
    ...brands.map((b) => entry(`/brands/${b.slug}`, b.updated_at, 0.8)),
    ...products.map((p) => entry(`/products/${p.slug}`, p.updated_at)),
    ...projects.map((p) => entry(`/projects/${p.slug}`, p.updated_at, 0.6)),
  ];
}

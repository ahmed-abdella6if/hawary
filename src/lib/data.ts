import "server-only";
import { cache as reactCache } from "react";
import { unstable_cache } from "next/cache";
import { getPublicClient } from "./supabase/server";
import { HOME_ORDER, SECTION_MAP, SECTIONS, type PageKey } from "./content-schema";
import { FALLBACK_BRANDS, FALLBACK_CATEGORIES, FALLBACK_PROJECT_CATEGORIES, FALLBACK_SERVICES } from "./fallback";
import type { Brand, Category, ContactInfo, Product, Project, ProjectCategory, SectionData, Service } from "./types";

/** Public data access. Uses the anon key: RLS returns published rows only. */

/** Tag on every cached public query; the dashboard clears it after each save. */
export const SITE_DATA_TAG = "site-data";

/**
 * Cache a public query across requests (Next data cache, refreshed every 5 minutes or when the
 * dashboard saves), and dedupe it within one render (React cache). Pages that read searchParams,
 * like /products?category=…, render per request, so without this they would hit Supabase every time.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function cache<A extends any[], R>(fn: (...args: A) => Promise<R>, key: string) {
  return reactCache(unstable_cache(fn, ["hawary", key], { tags: [SITE_DATA_TAG], revalidate: 300 }));
}

const PRODUCT_SELECT = "*, brand:brands(id,slug,name,logo_url), category:product_categories(id,slug,name_ar,name_en)";
const PROJECT_SELECT = "*, category:project_categories(id,slug,name_ar,name_en)";

function logError(scope: string, error: unknown) {
  if (error) console.error(`[data:${scope}]`, error);
}

export const getPageContent = cache(async (page: PageKey): Promise<Record<string, SectionData>> => {
  const out: Record<string, SectionData> = {};
  for (const s of SECTIONS.filter((x) => x.page === page)) {
    // same default ordering as saveSection / saveHomeLayout in the dashboard
    out[s.key] = { ...s.defaults, __visible: true, __order: Math.max(0, HOME_ORDER.indexOf(s.key)) * 10 };
  }
  const db = getPublicClient();
  if (!db) return out;
  const { data, error } = await db.from("site_content").select("key,data,is_visible,sort_order").eq("page", page);
  logError("content", error);
  for (const row of data ?? []) {
    const def = SECTION_MAP[row.key];
    if (!def) continue;
    out[row.key] = { ...def.defaults, ...(row.data as object), __visible: row.is_visible, __order: row.sort_order };
  }
  return out;
}, "getPageContent");

export const getContactInfo = cache(async (): Promise<ContactInfo> => {
  const empty: ContactInfo = {
    phones: [], whatsapp: null, email: null, address_ar: null, address_en: null, maintenance_address_ar: null,
    maintenance_address_en: null, map_url: null, map_embed_url: null, maintenance_map_url: null, working_hours_ar: null,
    working_hours_en: null, facebook_url: null, instagram_url: null, linkedin_url: null, youtube_url: null, tiktok_url: null,
  };
  const db = getPublicClient();
  if (!db) return empty;
  const { data, error } = await db
    .from("contact_info")
    .select("phones,whatsapp,email,address_ar,address_en,maintenance_address_ar,maintenance_address_en,map_url,map_embed_url,maintenance_map_url,working_hours_ar,working_hours_en,facebook_url,instagram_url,linkedin_url,youtube_url,tiktok_url")
    .eq("id", 1)
    .maybeSingle();
  logError("contact", error);
  return { ...empty, ...(data ?? {}), phones: data?.phones ?? [] };
}, "getContactInfo");

export const getCategories = cache(async (): Promise<Category[]> => {
  const db = getPublicClient();
  if (!db) return FALLBACK_CATEGORIES;
  const { data, error } = await db.from("product_categories").select("*").eq("is_published", true).order("sort_order");
  logError("categories", error);
  return (data as Category[]) ?? [];
}, "getCategories");

export const getBrands = cache(async (): Promise<Brand[]> => {
  const db = getPublicClient();
  if (!db) return FALLBACK_BRANDS;
  const { data, error } = await db.from("brands").select("*").eq("is_published", true).order("sort_order");
  logError("brands", error);
  return (data as Brand[]) ?? [];
}, "getBrands");

export const getBrand = cache(async (slug: string): Promise<Brand | null> => {
  const db = getPublicClient();
  if (!db) return FALLBACK_BRANDS.find((b) => b.slug === slug) ?? null;
  const { data, error } = await db.from("brands").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
  logError("brand", error);
  return (data as Brand) ?? null;
}, "getBrand");

export const getServices = cache(async (opts: { featured?: boolean } = {}): Promise<Service[]> => {
  const db = getPublicClient();
  if (!db) return FALLBACK_SERVICES;
  let q = db.from("services").select("*").eq("is_published", true).order("sort_order");
  if (opts.featured) q = q.eq("is_featured", true);
  const { data, error } = await q;
  logError("services", error);
  return (data as Service[]) ?? [];
}, "getServices");

export const getProducts = cache(
  async (opts: { featured?: boolean; brandId?: string; categoryId?: string; limit?: number } = {}): Promise<Product[]> => {
    const db = getPublicClient();
    if (!db) return [];
    let q = db.from("products").select(PRODUCT_SELECT).eq("is_published", true).order("sort_order").order("created_at", { ascending: false });
    if (opts.featured) q = q.eq("is_featured", true);
    if (opts.brandId) q = q.eq("brand_id", opts.brandId);
    if (opts.categoryId) q = q.eq("category_id", opts.categoryId);
    if (opts.limit) q = q.limit(opts.limit);
    const { data, error } = await q;
    logError("products", error);
    return (data as Product[]) ?? [];
  }, "getProducts");

export const getProduct = cache(async (slug: string): Promise<Product | null> => {
  const db = getPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("products").select(PRODUCT_SELECT).eq("slug", slug).eq("is_published", true).maybeSingle();
  logError("product", error);
  return (data as Product) ?? null;
}, "getProduct");

export const getProjectCategories = cache(async (): Promise<ProjectCategory[]> => {
  const db = getPublicClient();
  if (!db) return FALLBACK_PROJECT_CATEGORIES;
  const { data, error } = await db.from("project_categories").select("*").order("sort_order");
  logError("project_categories", error);
  return (data as ProjectCategory[]) ?? [];
}, "getProjectCategories");

export const getProjects = cache(async (opts: { featured?: boolean; limit?: number } = {}): Promise<Project[]> => {
  const db = getPublicClient();
  if (!db) return [];
  let q = db.from("projects").select(PROJECT_SELECT).eq("is_published", true).order("sort_order").order("created_at", { ascending: false });
  if (opts.featured) q = q.eq("is_featured", true);
  if (opts.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  logError("projects", error);
  return (data as Project[]) ?? [];
}, "getProjects");

export const getProject = cache(async (slug: string): Promise<Project | null> => {
  const db = getPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("projects").select(PROJECT_SELECT).eq("slug", slug).eq("is_published", true).maybeSingle();
  logError("project", error);
  return (data as Project) ?? null;
}, "getProject");

/** Slugs for sitemap / static params. */
export async function getAllSlugs() {
  const db = getPublicClient();
  if (!db) return { products: [], projects: [], brands: FALLBACK_BRANDS.map((b) => ({ slug: b.slug, updated_at: null })) };
  const [p, pr, b] = await Promise.all([
    db.from("products").select("slug,updated_at").eq("is_published", true),
    db.from("projects").select("slug,updated_at").eq("is_published", true),
    db.from("brands").select("slug,updated_at").eq("is_published", true),
  ]);
  return {
    products: (p.data ?? []) as { slug: string; updated_at: string | null }[],
    projects: (pr.data ?? []) as { slug: string; updated_at: string | null }[],
    brands: (b.data ?? []) as { slug: string; updated_at: string | null }[],
  };
}

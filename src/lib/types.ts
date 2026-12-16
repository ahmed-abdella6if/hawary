import type { Model, Spec } from "./fields";

export type Row = Record<string, unknown> & { id: string };

export type Category = Row & {
  slug: string; name_ar: string; name_en: string; description_ar: string | null; description_en: string | null;
  image_url: string | null; icon: string | null; sort_order: number; is_published: boolean;
};

export type Brand = Row & {
  slug: string; name: string; logo_url: string | null; tagline_ar: string | null; tagline_en: string | null;
  description_ar: string | null; description_en: string | null; distributor_info_ar: string | null; distributor_info_en: string | null;
  country: string | null; website_url: string | null; cover_image_url: string | null; images: string[]; sort_order: number;
  is_authorized?: boolean; category_ids?: string[];
};

export type Product = Row & {
  slug: string; name_ar: string; name_en: string; brand_id: string | null; category_id: string | null;
  summary_ar: string | null; summary_en: string | null; description_ar: string | null; description_en: string | null;
  applications_ar: string | null; applications_en: string | null; specs: Spec[]; models: Model[]; images: string[];
  datasheet_url: string | null; is_featured: boolean; is_published: boolean; sort_order: number;
  brand?: Pick<Brand, "id" | "slug" | "name" | "logo_url"> | null;
  category?: Pick<Category, "id" | "slug" | "name_ar" | "name_en"> | null;
};

export type Service = Row & {
  slug: string; title_ar: string; title_en: string; summary_ar: string | null; summary_en: string | null;
  details_ar: string | null; details_en: string | null; image_url: string | null; icon: string | null;
  cta_label_ar: string | null; cta_label_en: string | null; cta_href: string | null; is_featured: boolean; sort_order: number;
};

export type ProjectCategory = Row & { slug: string; name_ar: string; name_en: string; sort_order: number };

export type Project = Row & {
  slug: string; title_ar: string; title_en: string; category_id: string | null; location_ar: string | null; location_en: string | null;
  client_name: string | null; show_client: boolean; year: number | null; description_ar: string | null; description_en: string | null;
  equipment_ar: string | null; equipment_en: string | null; services_ar: string | null; services_en: string | null;
  cover_image_url: string | null; images: string[]; is_featured: boolean; sort_order: number;
  category?: Pick<ProjectCategory, "id" | "slug" | "name_ar" | "name_en"> | null;
};

export type ContactInfo = {
  phones: string[]; whatsapp: string | null; email: string | null; address_ar: string | null; address_en: string | null;
  maintenance_address_ar: string | null; maintenance_address_en: string | null; map_url: string | null; map_embed_url: string | null;
  maintenance_map_url: string | null; working_hours_ar: string | null; working_hours_en: string | null;
  facebook_url: string | null; instagram_url: string | null; linkedin_url: string | null; youtube_url: string | null; tiktok_url: string | null;
};

export type SectionData = Record<string, unknown> & { __visible?: boolean; __order?: number };

export const LEAD_STATUSES = ["new", "contacted", "in_progress", "completed", "cancelled"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export const LEAD_TYPES = ["general", "quote", "product", "maintenance"] as const;
export type LeadType = (typeof LEAD_TYPES)[number];

export type Attachment = { path: string; name: string; type: string; size: number };

export type Lead = {
  id: string; ref: number; type: LeadType; status: LeadStatus; full_name: string; company_name: string | null; phone: string;
  email: string | null; subject: string | null; message: string | null; product_id: string | null; product_name: string | null;
  product_category: string | null; product_model: string | null; equipment_type: string | null; quantity: string | null;
  location: string | null; problem_description: string | null; attachments: Attachment[]; locale: string; source_page: string | null;
  is_read: boolean; created_at: string; updated_at: string;
};

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "جديد", contacted: "تم التواصل", in_progress: "قيد التنفيذ", completed: "مكتمل", cancelled: "ملغي",
};
export const TYPE_LABEL: Record<LeadType, string> = {
  general: "تواصل عام", quote: "طلب عرض سعر", product: "استفسار عن منتج", maintenance: "طلب صيانة",
};

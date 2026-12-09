import type { Field } from "./fields";

export type EntityKey = "products" | "product_categories" | "brands" | "services" | "projects" | "project_categories";

export type EntityDef = {
  key: EntityKey;
  table: EntityKey;
  label: string; // plural, Arabic
  singular: string;
  /** column used for the admin list title */
  titleField: string;
  hasPublish: boolean;
  hasFeatured: boolean;
  /** path on the public site, `{slug}` replaced */
  publicPath?: string;
  fields: Field[];
};

const slug: Field = { name: "slug", type: "slug", label: "الرابط (Slug)", required: true, help: "حروف إنجليزية صغيرة وأرقام وشرطات فقط، مثال: vansan-4-inch-motor" };
const sort: Field = { name: "sort_order", type: "number", label: "ترتيب العرض", help: "الأصغر يظهر أولًا" };
const published: Field = { name: "is_published", type: "boolean", label: "منشور على الموقع" };
const featured: Field = { name: "is_featured", type: "boolean", label: "مميز (يظهر في الصفحة الرئيسية)" };

export const ENTITIES: Record<EntityKey, EntityDef> = {
  products: {
    key: "products",
    table: "products",
    label: "المنتجات",
    singular: "منتج",
    titleField: "name_ar",
    hasPublish: true,
    hasFeatured: true,
    publicPath: "/products/{slug}",
    fields: [
      { name: "name", type: "i18n", label: "اسم المنتج", required: true },
      slug,
      { name: "brand_id", type: "select", source: "brands", label: "العلامة التجارية" },
      { name: "category_id", type: "select", source: "product_categories", label: "الفئة" },
      { name: "summary", type: "i18n-textarea", label: "وصف مختصر", rows: 2 },
      { name: "description", type: "i18n-textarea", label: "الوصف التفصيلي", rows: 6 },
      { name: "images", type: "images", label: "صور المنتج", folder: "products", max: 12, help: "الصورة الأولى هي الصورة الرئيسية" },
      { name: "specs", type: "specs", label: "المواصفات الفنية" },
      { name: "models", type: "models", label: "الموديلات المتاحة" },
      { name: "applications", type: "i18n-textarea", label: "التطبيقات (سطر لكل تطبيق)", rows: 4 },
      { name: "datasheet_url", type: "url", label: "رابط الكتالوج (PDF)" },
      published, featured, sort,
    ],
  },
  product_categories: {
    key: "product_categories",
    table: "product_categories",
    label: "فئات المنتجات",
    singular: "فئة",
    titleField: "name_ar",
    hasPublish: true,
    hasFeatured: false,
    publicPath: "/products?category={slug}",
    fields: [
      { name: "name", type: "i18n", label: "اسم الفئة", required: true },
      slug,
      { name: "description", type: "i18n-textarea", label: "الوصف", rows: 3 },
      { name: "image_url", type: "image", label: "صورة الفئة", folder: "categories" },
      published, sort,
    ],
  },
  brands: {
    key: "brands",
    table: "brands",
    label: "العلامات التجارية",
    singular: "علامة",
    titleField: "name",
    hasPublish: true,
    hasFeatured: false,
    publicPath: "/brands/{slug}",
    fields: [
      { name: "name", type: "text", label: "اسم العلامة", required: true },
      slug,
      { name: "logo_url", type: "image", label: "الشعار الرسمي", folder: "brands", help: "استخدم الشعار الرسمي للعلامة فقط (PNG/SVG بخلفية شفافة)" },
      { name: "tagline", type: "i18n", label: "صفة التوزيع", help: "مثال: موزع معتمد" },
      { name: "description", type: "i18n-textarea", label: "نبذة عن العلامة", rows: 4 },
      { name: "distributor_info", type: "i18n-textarea", label: "معلومات التوزيع", rows: 3 },
      { name: "country", type: "text", label: "بلد المنشأ" },
      { name: "website_url", type: "url", label: "الموقع الرسمي" },
      { name: "cover_image_url", type: "image", label: "صورة الغلاف", folder: "brands" },
      { name: "images", type: "images", label: "صور إضافية", folder: "brands", max: 8 },
      published, sort,
    ],
  },
  services: {
    key: "services",
    table: "services",
    label: "الخدمات",
    singular: "خدمة",
    titleField: "title_ar",
    hasPublish: true,
    hasFeatured: true,
    publicPath: "/services#{slug}",
    fields: [
      { name: "title", type: "i18n", label: "اسم الخدمة", required: true },
      slug,
      { name: "summary", type: "i18n-textarea", label: "وصف مختصر", rows: 2 },
      { name: "details", type: "i18n-textarea", label: "التفاصيل (سطر لكل نقطة)", rows: 4 },
      { name: "image_url", type: "image", label: "الصورة", folder: "services" },
      { name: "cta_label", type: "i18n", label: "نص زر الإجراء" },
      { name: "cta_href", type: "text", label: "رابط زر الإجراء", help: "مثال: /contact?form=maintenance" },
      published, featured, sort,
    ],
  },
  projects: {
    key: "projects",
    table: "projects",
    label: "المشروعات",
    singular: "مشروع",
    titleField: "title_ar",
    hasPublish: true,
    hasFeatured: true,
    publicPath: "/projects/{slug}",
    fields: [
      { name: "title", type: "i18n", label: "اسم المشروع", required: true },
      slug,
      { name: "category_id", type: "select", source: "project_categories", label: "فئة المشروع" },
      { name: "location", type: "i18n", label: "الموقع" },
      { name: "year", type: "number", label: "سنة التنفيذ", min: 1989, max: 2100 },
      { name: "client_name", type: "text", label: "اسم العميل" },
      { name: "show_client", type: "boolean", label: "إظهار اسم العميل (بعد الحصول على إذن النشر)" },
      { name: "description", type: "i18n-textarea", label: "وصف المشروع", rows: 5 },
      { name: "equipment", type: "i18n-textarea", label: "المعدات الموردة (سطر لكل بند)", rows: 3 },
      { name: "services", type: "i18n-textarea", label: "الخدمات المنفذة (سطر لكل بند)", rows: 3 },
      { name: "cover_image_url", type: "image", label: "صورة الغلاف", folder: "projects" },
      { name: "images", type: "images", label: "صور المشروع", folder: "projects", max: 24 },
      published, featured, sort,
    ],
  },
  project_categories: {
    key: "project_categories",
    table: "project_categories",
    label: "فئات المشروعات",
    singular: "فئة",
    titleField: "name_ar",
    hasPublish: false,
    hasFeatured: false,
    fields: [{ name: "name", type: "i18n", label: "اسم الفئة", required: true }, slug, sort],
  },
};

export const isEntityKey = (k: string): k is EntityKey => k in ENTITIES;

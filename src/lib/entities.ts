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
const published: Field = { name: "is_published", type: "boolean", label: "ظاهر على الموقع" };
const featured: Field = { name: "is_featured", type: "boolean", label: "مميز (يظهر في الصفحة الرئيسية)" };

export const ENTITIES: Record<EntityKey, EntityDef> = {
  products: {
    key: "products",
    table: "products",
    label: "المنتجات",
    singular: "منتج",
    titleField: "name_ar",
    hasPublish: true,
    hasFeatured: false,
    publicPath: "/products/{slug}",
    fields: [
      { name: "name", type: "i18n", label: "اسم المنتج", required: true, help: "الاسم بالإنجليزية اختياري" },
      { name: "images", type: "images", label: "صورة المنتج", folder: "products", max: 1 },
      { name: "summary", type: "i18n-textarea", label: "وصف مختصر", rows: 3 },
      { name: "category_id", type: "select", source: "product_categories", label: "الفئة", required: true },
      { name: "brand_id", type: "select", source: "brands", label: "البراند (اختياري)" },
      published,
    ],
  },
  product_categories: {
    key: "product_categories",
    table: "product_categories",
    label: "الفئات",
    singular: "فئة",
    titleField: "name_ar",
    hasPublish: true,
    hasFeatured: false,
    publicPath: "/products?category={slug}",
    fields: [
      { name: "name", type: "i18n", label: "اسم الفئة", required: true, help: "الاسم الإنجليزي اختياري" },
      { name: "description", type: "i18n-textarea", label: "وصف قصير", rows: 3 },
      { name: "image_url", type: "image", label: "صورة الفئة", folder: "categories", help: "تظهر في بطاقة الفئة بالصفحة الرئيسية وصفحة المنتجات. بدونها يظهر رسم توضيحي." },
      published, sort,
    ],
  },
  brands: {
    key: "brands",
    table: "brands",
    label: "البراندات",
    singular: "براند",
    titleField: "name",
    hasPublish: true,
    hasFeatured: false,
    publicPath: "/brands/{slug}",
    fields: [
      { name: "name", type: "text", label: "اسم البراند", required: true },
      { name: "logo_url", type: "image", label: "شعار البراند", folder: "brands", help: "استخدم الشعار الرسمي للبراند (يفضل PNG بخلفية شفافة)" },
      { name: "description", type: "i18n-textarea", label: "وصف مختصر", rows: 3 },
      { name: "category_ids", type: "multi-select", source: "product_categories", label: "فئات البراند", help: "اختر فئة أو أكثر. يظهر البراند عند فتح هذه الفئات في صفحة المنتجات، وتظهر أسماؤها على بطاقة البراند وصفحته." },
      { name: "is_authorized", type: "boolean", label: "موزع معتمد لهذا البراند", help: "فعّله فقط إذا كان التوزيع المعتمد مؤكدًا. غير ذلك يظهر البراند كـ«نوفر قطع غياره»." },
      published,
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
    hasFeatured: false,
    publicPath: "/projects/{slug}",
    fields: [
      { name: "title", type: "i18n", label: "اسم المشروع", required: true, help: "الاسم بالإنجليزية اختياري" },
      { name: "cover_image_url", type: "image", label: "الصورة الرئيسية", folder: "projects" },
      { name: "images", type: "images", label: "صور إضافية", folder: "projects", max: 24 },
      { name: "description", type: "i18n-textarea", label: "وصف المشروع", rows: 5 },
      { name: "category_id", type: "select", source: "project_categories", label: "نوع المشروع" },
      { name: "location", type: "i18n", label: "الموقع" },
      { name: "year", type: "number", label: "سنة التنفيذ", min: 1989, max: 2100 },
      published,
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

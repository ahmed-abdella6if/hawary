/**
 * Preview data used ONLY when Supabase is not configured (e.g. first local run).
 * Mirrors supabase/seed.sql. Once the database is connected, everything comes from it.
 */
import type { Brand, Category, ProjectCategory, Service } from "./types";

const base = { sort_order: 0, is_published: true };

export const FALLBACK_CATEGORIES: Category[] = [
  ["submersible-motors", "مواتير غاطسة", "Submersible Motors", "مواتير غاطسة لتشغيل طلمبات الآبار بكفاءة واعتمادية عالية.", "Submersible motors that drive borehole pumps reliably and efficiently.", "motor"],
  ["water-pumps", "طلمبات المياه", "Water Pumps", "طلمبات مياه سطحية وطاردة مركزية للاستخدامات الزراعية والصناعية والمدنية.", "Surface and centrifugal water pumps for agricultural, industrial and civil use.", "pump"],
  ["deep-well-pumps", "طلمبات الآبار العميقة", "Deep Well Pumps", "طلمبات غاطسة للآبار العميقة بقدرات وأعماق مختلفة.", "Submersible deep-well pumps for a wide range of depths and flow rates.", "well"],
  ["irrigation-equipment", "مستلزمات الري الحديث", "Irrigation Equipment", "توريدات أنظمة الري الحديث بالتنقيط والرش ومستلزماتها.", "Modern drip and sprinkler irrigation systems and supplies.", "irrigation"],
  ["spare-parts", "قطع غيار أصلية", "Original Spare Parts", "قطع غيار أصلية للمواتير والطلمبات لضمان الأداء وطول العمر.", "Original spare parts for motors and pumps to protect performance and service life.", "parts"],
  ["installation-accessories", "مستلزمات التركيب", "Installation Accessories", "كابلات ومواسير ولوحات تحكم وملحقات التركيب.", "Cables, pipes, control panels and installation accessories.", "accessories"],
].map(([slug, name_ar, name_en, description_ar, description_en, icon], i) => ({
  ...base, id: `fallback-cat-${i}`, slug, name_ar, name_en, description_ar, description_en, icon, image_url: null, sort_order: i + 1,
}));

export const FALLBACK_BRANDS: Brand[] = [
  {
    ...base, id: "fallback-brand-0", slug: "vansan", name: "VANSAN", logo_url: null, tagline_ar: "موزع معتمد", tagline_en: "Authorized Distributor",
    description_ar: "فانسان علامة متخصصة في تصنيع المواتير والطلمبات الغاطسة لتطبيقات الآبار والمياه.",
    description_en: "VANSAN is a manufacturer specialised in submersible motors and pumps for borehole and water applications.",
    distributor_info_ar: "الهواري موزع معتمد لمنتجات VANSAN، مع توفير قطع الغيار والدعم الفني وخدمات الصيانة.",
    distributor_info_en: "AL HAWARY is an authorized distributor of VANSAN products, backed by spare parts, technical support and maintenance services.",
    country: "Türkiye", website_url: null, cover_image_url: null, images: [], sort_order: 1,
  },
  {
    ...base, id: "fallback-brand-1", slug: "caprari", name: "CAPRARI", logo_url: null, tagline_ar: "موزع معتمد", tagline_en: "Authorized Distributor",
    description_ar: "كابراري علامة إيطالية متخصصة في حلول ضخ المياه والطلمبات للقطاعات الزراعية والصناعية والمدنية.",
    description_en: "CAPRARI is an Italian brand specialised in water pumping solutions for agricultural, industrial and civil sectors.",
    distributor_info_ar: "الهواري موزع معتمد لمنتجات CAPRARI، مع توفير قطع الغيار والدعم الفني وخدمات الصيانة.",
    distributor_info_en: "AL HAWARY is an authorized distributor of CAPRARI products, backed by spare parts, technical support and maintenance services.",
    country: "Italy", website_url: null, cover_image_url: null, images: [], sort_order: 2,
  },
];

const svc = (
  i: number, slug: string, title_ar: string, title_en: string, summary_ar: string, summary_en: string,
  details_ar: string, details_en: string, icon: string, cta_label_ar: string, cta_label_en: string, cta_href: string,
): Service => ({
  ...base, id: `fallback-svc-${i}`, slug, title_ar, title_en, summary_ar, summary_en, details_ar, details_en, icon,
  cta_label_ar, cta_label_en, cta_href, image_url: null, is_featured: true, sort_order: i + 1,
});

export const FALLBACK_SERVICES: Service[] = [
  svc(0, "equipment-supply", "توريد المعدات", "Equipment Supply", "توريد طلمبات ومواتير المياه ومنتجات الري الحديث والمعدات المرتبطة بها.", "Supply of water pumps, motors, irrigation products and related equipment.",
    "اختيار الطلمبة والموتور المناسبين لطبيعة المشروع\nمنتجات أصلية من علامات معتمدة\nتوريد مستلزمات التركيب والتشغيل", "Selecting the right pump and motor for each project\nGenuine products from authorized brands\nSupply of installation and operation accessories",
    "supply", "اطلب عرض سعر", "Request a quotation", "/contact?form=quote"),
  svc(1, "installation-commissioning", "التركيب والتشغيل", "Installation & Commissioning", "تركيب وتشغيل احترافي وفقًا لمتطلبات كل مشروع.", "Professional installation and commissioning according to project requirements.",
    "معاينة الموقع وتحديد متطلبات التركيب\nتركيب المعدات وتوصيلها\nالتشغيل التجريبي والتأكد من الأداء", "Site survey and installation requirements\nEquipment installation and connection\nTrial run and performance verification",
    "install", "تواصل مع فريقنا الفني", "Talk to our technical team", "/contact?form=quote"),
  svc(2, "maintenance-repair", "الصيانة والإصلاح", "Maintenance & Repair", "فحص ميكانيكي وكهربائي وتشخيص الأعطال وإصلاح احترافي.", "Mechanical and electrical inspection, fault diagnosis and professional repair.",
    "تشخيص دقيق للأعطال\nإصلاح المواتير والطلمبات\nاختبار المعدات قبل التسليم", "Accurate fault diagnosis\nMotor and pump repair\nEquipment testing before delivery",
    "maintenance", "اطلب خدمة صيانة", "Request maintenance", "/contact?form=maintenance"),
  svc(3, "field-services", "الخدمات الميدانية", "Field Services", "دعم فني ومعاينات ميدانية ومتابعة في موقع العمل.", "Technical support, site inspections and field follow-up.",
    "معاينة المعدات في الموقع\nدعم فني ومتابعة ميدانية\nتوصيات فنية لتحسين الأداء", "On-site equipment inspection\nField technical support and follow-up\nTechnical recommendations to improve performance",
    "field", "اطلب زيارة فنية", "Request a site visit", "/contact?form=maintenance"),
  svc(4, "spare-parts", "قطع الغيار", "Spare Parts", "توريد قطع الغيار ومكونات المعدات المناسبة.", "Supply of suitable spare parts and equipment components.",
    "قطع غيار أصلية\nتحديد القطعة المناسبة للموديل\nتوافر سريع حسب المخزون", "Original spare parts\nMatching the right part to your model\nFast availability subject to stock",
    "parts", "اطلب قطعة غيار", "Request a spare part", "/contact?form=quote"),
  svc(5, "general-contracting", "المقاولات العامة", "General Contracting", "تنفيذ وتوريد الأعمال المرتبطة بالمقاولات وفقًا لمتطلبات المشروع.", "Execution and supply of contracting-related works according to project requirements.",
    "دراسة متطلبات المشروع\nتنفيذ الأعمال المرتبطة بمجال المياه والري\nالتنسيق والمتابعة حتى التسليم", "Studying project requirements\nExecuting water and irrigation related works\nCoordination and follow-up through handover",
    "contracting", "ناقش مشروعك معنا", "Discuss your project", "/contact?form=quote"),
];

export const FALLBACK_PROJECT_CATEGORIES: ProjectCategory[] = [
  ["deep-well", "مشروعات الآبار العميقة", "Deep Well Projects"],
  ["pump-motor-supply", "توريد الطلمبات والمواتير", "Pump & Motor Supply"],
  ["irrigation", "مشروعات الري", "Irrigation Projects"],
  ["maintenance", "مشروعات الصيانة", "Maintenance Projects"],
  ["general-contracting", "المقاولات العامة", "General Contracting"],
  ["industrial", "مشروعات صناعية كبرى", "Major Industrial Projects"],
].map(([slug, name_ar, name_en], i) => ({ id: `fallback-pcat-${i}`, slug, name_ar, name_en, sort_order: i + 1 }));

import Link from "next/link";
import { ArrowLeft, ExternalLink, Home, Building2, Wrench, ShieldCheck, Phone, ListChecks } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { PAGES, type PageKey } from "@/lib/content-schema";
import { PageTitle } from "@/components/admin/ui";

export const metadata = { title: "محتوى الموقع" };

/** The things the owner edits most, in plain words. */
const MAIN: { key: PageKey | "contact-info" | "services"; label: string; hint: string; Icon: typeof Home; href: string; view?: string }[] = [
  { key: "home", label: "الصفحة الرئيسية", hint: "نصوص وصور الصفحة الرئيسية وترتيب أقسامها", Icon: Home, href: "/admin/content/home", view: "/ar" },
  { key: "about", label: "معلومات الشركة", hint: "من نحن، التاريخ، الرؤية والرسالة، القيم", Icon: Building2, href: "/admin/content/about", view: "/ar/about" },
  { key: "maintenance", label: "معلومات الصيانة", hint: "خدمة الصيانة لحد عندك، المزايا، مراحل العمل، صور المركز", Icon: Wrench, href: "/admin/content/maintenance", view: "/ar/maintenance" },
  { key: "warranty", label: "الضمان", hint: "ضمان الصيانة 4 أشهر وبنود ما بعد البيع", Icon: ShieldCheck, href: "/admin/content/warranty", view: "/ar/warranty" },
  { key: "contact-info", label: "بيانات التواصل", hint: "أرقام الهاتف، واتساب، البريد، العناوين، الخريطة، مواعيد العمل", Icon: Phone, href: "/admin/contact", view: "/ar/contact" },
  { key: "services", label: "الخدمات", hint: "قائمة الخدمات المعروضة في صفحة «خدماتنا»", Icon: ListChecks, href: "/admin/services", view: "/ar/services" },
];

const OTHER: PageKey[] = ["products", "services", "projects", "contact"];

export default async function ContentIndex() {
  await requireAdmin();
  return (
    <>
      <PageTitle title="محتوى الموقع" description="اختر ما تريد تعديله. التغييرات تظهر على الموقع فور الحفظ." />
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {MAIN.map(({ key, label, hint, Icon, href, view }) => (
          <li key={key} className="flex flex-col border border-line bg-white">
            <Link href={href} className="group flex flex-1 items-start gap-4 p-5 hover:bg-paper/60">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-navy-900 text-leaf">
                <Icon className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <h2 className="text-lg font-bold">{label}</h2>
                <p className="mt-1 text-sm text-muted">{hint}</p>
              </div>
              <ArrowLeft className="mt-1 h-5 w-5 text-muted transition-transform group-hover:-translate-x-1" />
            </Link>
            {view && (
              <a href={view} target="_blank" className="flex items-center gap-2 border-t border-line px-5 py-3 text-xs text-muted hover:text-navy-900">
                عرض على الموقع <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </li>
        ))}
      </ul>

      <details className="mt-10 border border-line bg-white">
        <summary className="cursor-pointer px-5 py-4 text-sm font-semibold">عناوين الصفحات الأخرى</summary>
        <ul className="grid gap-px border-t border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {PAGES.filter((p) => OTHER.includes(p.key)).map((p) => (
            <li key={p.key} className="bg-white">
              <Link href={`/admin/content/${p.key}`} className="flex items-center justify-between px-5 py-4 text-sm hover:bg-paper">
                {p.label} <ArrowLeft className="h-4 w-4 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}

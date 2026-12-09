import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { PAGES, sectionsOf } from "@/lib/content-schema";
import { PageTitle } from "@/components/admin/ui";

export const metadata = { title: "صفحات الموقع" };

export default async function ContentIndex() {
  const { db } = await requireAdmin();
  const { data } = await db.from("site_content").select("page,updated_at");
  const last = new Map<string, string>();
  (data ?? []).forEach((r) => {
    if (!last.has(r.page) || last.get(r.page)! < r.updated_at) last.set(r.page, r.updated_at);
  });
  return (
    <>
      <PageTitle title="صفحات الموقع" description="عدّل نصوص وصور كل صفحة. التغييرات تظهر على الموقع فور الحفظ." />
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {PAGES.map((p) => (
          <li key={p.key} className="flex flex-col border border-line bg-white">
            <Link href={`/admin/content/${p.key}`} className="group flex flex-1 items-start justify-between gap-4 p-5 hover:bg-paper/60">
              <div>
                <h2 className="text-lg font-bold">{p.label}</h2>
                <p className="mt-1 text-sm text-muted">{sectionsOf(p.key).length} أقسام قابلة للتعديل</p>
                <p className="mt-3 text-xs text-muted">{last.get(p.key) ? `آخر تعديل: ${new Date(last.get(p.key)!).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" })}` : "المحتوى الافتراضي"}</p>
              </div>
              <ArrowLeft className="h-5 w-5 text-muted transition-transform group-hover:-translate-x-1" />
            </Link>
            <a href={`/ar${p.path}`} target="_blank" className="flex items-center gap-2 border-t border-line px-5 py-3 text-xs text-muted hover:text-navy-900">
              عرض الصفحة <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm text-muted">
        المنتجات والخدمات والمشروعات والعلامات تُدار من أقسامها في القائمة الجانبية. بيانات الهاتف والعنوان من «بيانات التواصل».
      </p>
    </>
  );
}

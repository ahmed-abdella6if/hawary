import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import { requireAdmin, roleAtLeast } from "@/lib/admin/auth";
import { HOME_ORDER, PAGES, SECTION_MAP, sectionsOf, type PageKey } from "@/lib/content-schema";
import { SectionEditor } from "@/components/admin/SectionEditor";
import { HomeLayoutEditor } from "@/components/admin/HomeLayoutEditor";

export default async function ContentPageEditor({ params }: PageProps<"/admin/content/[page]">) {
  const { page } = await params;
  const meta = PAGES.find((p) => p.key === page);
  if (!meta) notFound();
  const { db, admin } = await requireAdmin();
  const { data } = await db.from("site_content").select("key,data,is_visible,sort_order").eq("page", page);
  const rows = new Map((data ?? []).map((r) => [r.key, r]));
  const sections = sectionsOf(page as PageKey);

  const homeOrder =
    page === "home"
      ? [...HOME_ORDER]
          .sort((a, b) => (rows.get(a)?.sort_order ?? HOME_ORDER.indexOf(a) * 10) - (rows.get(b)?.sort_order ?? HOME_ORDER.indexOf(b) * 10))
          .map((k) => ({ key: k, label: SECTION_MAP[k].label, visible: rows.get(k)?.is_visible ?? true }))
      : null;

  return (
    <>
      <Link href="/admin/content" className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-navy-900">
        <ArrowRight className="h-4 w-4" /> صفحات الموقع
      </Link>
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">{meta.label}</h1>
          <p className="mt-1.5 text-muted">كل قسم يُحفظ وحده. الحقول باللغتين العربية والإنجليزية.</p>
        </div>
        <a href={`/ar${meta.path}`} target="_blank" className="inline-flex h-11 items-center gap-2 border border-line bg-white px-4 text-sm font-semibold hover:border-navy-900">
          عرض الصفحة <ExternalLink className="h-4 w-4" />
        </a>
      </div>
      <div className="grid gap-4">
        {homeOrder && <HomeLayoutEditor initial={homeOrder} />}
        {sections.map((s, i) => {
          const row = rows.get(s.key);
          return (
            <SectionEditor
              key={s.key}
              sectionKey={s.key}
              label={s.label}
              fields={s.fields}
              initial={{ ...s.defaults, ...((row?.data as object) ?? {}) }}
              visible={row?.is_visible ?? true}
              saved={!!row}
              defaultOpen={i === 0}
              canReset={roleAtLeast(admin.role, "admin")}
            />
          );
        })}
      </div>
    </>
  );
}

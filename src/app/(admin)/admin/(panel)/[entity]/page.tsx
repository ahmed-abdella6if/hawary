import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { ENTITIES, isEntityKey } from "@/lib/entities";
import { PageTitle } from "@/components/admin/ui";
import { EntityList, type ListRow } from "@/components/admin/EntityList";

const SELECT: Record<string, string> = {
  products: "id,slug,name_ar,name_en,images,is_published,is_featured,sort_order,updated_at,brand:brands(name),category:product_categories(name_ar)",
  projects: "id,slug,title_ar,title_en,cover_image_url,images,is_published,is_featured,sort_order,updated_at,location_ar,category:project_categories(name_ar)",
  brands: "id,slug,name,logo_url,cover_image_url,is_published,sort_order,updated_at",
  services: "id,slug,title_ar,title_en,image_url,is_published,is_featured,sort_order,updated_at",
  product_categories: "id,slug,name_ar,name_en,image_url,is_published,sort_order,updated_at",
  project_categories: "id,slug,name_ar,name_en,sort_order,updated_at",
};

export default async function EntityListPage({ params }: PageProps<"/admin/[entity]">) {
  const { entity } = await params;
  if (!isEntityKey(entity)) notFound();
  const { db } = await requireAdmin();
  const def = ENTITIES[entity];
  const { data, error } = await db.from(def.table).select(SELECT[entity]).order("sort_order").order("created_at", { ascending: false });
  if (error) console.error(error);

  const one = <T,>(v: T | T[] | null | undefined) => (Array.isArray(v) ? v[0] : v);
  const rows: ListRow[] = ((data ?? []) as unknown as Record<string, unknown>[]).map((r) => {
    const brand = one(r.brand as { name: string } | null);
    const cat = one(r.category as { name_ar: string } | null);
    const imgs = (r.images as string[] | undefined) ?? [];
    return {
      id: r.id as string,
      title: String(r[def.titleField] ?? ""),
      subtitle: [brand?.name, cat?.name_ar, r.location_ar as string, r.slug as string].filter(Boolean).join(" · "),
      image: (r.logo_url as string) || (r.cover_image_url as string) || (r.image_url as string) || imgs[0] || null,
      is_published: r.is_published as boolean | undefined,
      is_featured: r.is_featured as boolean | undefined,
      updated_at: r.updated_at as string,
    };
  });

  return (
    <>
      <PageTitle
        title={def.label}
        description={`${rows.length} عنصر`}
        actions={
          <Link href={`/admin/${entity}/new`} className="inline-flex h-11 items-center gap-2 bg-navy-900 px-5 text-sm font-semibold text-white hover:bg-navy-800">
            <Plus className="h-4 w-4" /> إضافة {def.singular}
          </Link>
        }
      />
      <EntityList entity={entity} rows={rows} hasPublish={def.hasPublish} hasFeatured={def.hasFeatured} />
    </>
  );
}

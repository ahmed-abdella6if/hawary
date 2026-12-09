import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Relations } from "@/components/admin/FieldInput";

export async function loadRelations(db: SupabaseClient): Promise<Relations> {
  const [b, c, p] = await Promise.all([
    db.from("brands").select("id,name").order("sort_order"),
    db.from("product_categories").select("id,name_ar").order("sort_order"),
    db.from("project_categories").select("id,name_ar").order("sort_order"),
  ]);
  return {
    brands: (b.data ?? []).map((x) => ({ id: x.id, label: x.name })),
    product_categories: (c.data ?? []).map((x) => ({ id: x.id, label: x.name_ar })),
    project_categories: (p.data ?? []).map((x) => ({ id: x.id, label: x.name_ar })),
  };
}

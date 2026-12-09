import { notFound } from "next/navigation";
import { requireAdmin, roleAtLeast } from "@/lib/admin/auth";
import { ENTITIES, isEntityKey } from "@/lib/entities";
import { loadRelations } from "@/lib/admin/relations";
import { EntityEditor } from "@/components/admin/EntityEditor";

export default async function EntityEditPage({ params }: PageProps<"/admin/[entity]/[id]">) {
  const { entity, id } = await params;
  if (!isEntityKey(entity)) notFound();
  const { db, admin } = await requireAdmin();
  const def = ENTITIES[entity];
  let row: Record<string, unknown> | null = null;
  if (id !== "new") {
    if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
    const { data } = await db.from(def.table).select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    row = data;
  }
  const relations = await loadRelations(db);
  return <EntityEditor key={id} entity={entity} initial={row} relations={relations} canDelete={roleAtLeast(admin.role, "admin")} />;
}

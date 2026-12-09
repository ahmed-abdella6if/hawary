import { requireAdmin, roleAtLeast } from "@/lib/admin/auth";
import { PageTitle } from "@/components/admin/ui";
import { MediaLibrary } from "@/components/admin/MediaLibrary";
import type { MediaRow } from "@/lib/admin/upload";

export const metadata = { title: "مكتبة الوسائط" };

export default async function MediaPage() {
  const { db, admin } = await requireAdmin();
  const { data } = await db.from("media").select("*").order("created_at", { ascending: false }).limit(1000);
  return (
    <>
      <PageTitle title="مكتبة الوسائط" description="ارفع الصور مرة واحدة واستخدمها في أي مكان بالموقع. يتم ضغط الصور الكبيرة وتحويلها إلى WebP تلقائيًا." />
      <MediaLibrary initial={(data as MediaRow[]) ?? []} canDelete={roleAtLeast(admin.role, "admin")} />
    </>
  );
}

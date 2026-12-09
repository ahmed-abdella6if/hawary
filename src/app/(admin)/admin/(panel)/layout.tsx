import { requireAdmin } from "@/lib/admin/auth";
import { getUnread } from "@/lib/admin/queries";
import { AdminShell } from "@/components/admin/Shell";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { admin, db } = await requireAdmin();
  const unread = await getUnread(db);
  return (
    <AdminShell name={admin.full_name || admin.email} role={admin.role} initialUnread={unread}>
      {children}
    </AdminShell>
  );
}

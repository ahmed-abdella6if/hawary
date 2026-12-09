import { requireAdmin } from "@/lib/admin/auth";
import { PageTitle } from "@/components/admin/ui";
import { UsersManager } from "./UsersManager";

export const metadata = { title: "المسؤولون" };

export default async function UsersPage() {
  const { db, user } = await requireAdmin("owner");
  const { data } = await db.from("admin_users").select("id,email,full_name,role,is_active,created_at").order("created_at");
  return (
    <>
      <PageTitle title="المسؤولون والصلاحيات" description="لا يوجد تسجيل عام. يضيف المالك المسؤولين من هنا فقط." />
      <UsersManager users={data ?? []} currentId={user.id} />
      <div className="mt-6 grid gap-2 border border-line bg-white p-5 text-sm text-muted">
        <p><b className="text-navy-900">مالك:</b> كل الصلاحيات، بما فيها إدارة المسؤولين.</p>
        <p><b className="text-navy-900">مسؤول:</b> كل المحتوى والطلبات وبيانات التواصل والحذف — دون إدارة المسؤولين.</p>
        <p><b className="text-navy-900">محرر:</b> تعديل المحتوى ومتابعة الطلبات — دون حذف أو تعديل بيانات التواصل.</p>
      </div>
    </>
  );
}

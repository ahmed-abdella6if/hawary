import { requireAdmin } from "@/lib/admin/auth";
import { Card, PageTitle } from "@/components/admin/ui";
import { PasswordForm } from "./PasswordForm";

export const metadata = { title: "حسابي" };

export default async function AccountPage() {
  const { admin } = await requireAdmin();
  return (
    <>
      <PageTitle title="حسابي" />
      <div className="grid max-w-3xl gap-6">
        <Card title="البيانات">
          <dl className="grid gap-3 text-sm sm:grid-cols-3">
            <div><dt className="text-muted">الاسم</dt><dd className="font-semibold">{admin.full_name || "—"}</dd></div>
            <div><dt className="text-muted">البريد</dt><dd className="font-semibold" dir="ltr">{admin.email}</dd></div>
            <div><dt className="text-muted">الدور</dt><dd className="font-semibold">{admin.role === "owner" ? "مالك" : admin.role === "admin" ? "مسؤول" : "محرر"}</dd></div>
          </dl>
        </Card>
        <Card title="تغيير كلمة المرور"><PasswordForm /></Card>
      </div>
    </>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { UserPlus } from "lucide-react";
import { createAdminUser, updateAdminUser } from "../../actions";
import { Btn, Card, Switch, inputCls, useToast } from "@/components/admin/ui";

type U = { id: string; email: string; full_name: string | null; role: string; is_active: boolean; created_at: string };
const ROLES = [["owner", "مالك"], ["admin", "مسؤول"], ["editor", "محرر"]];

export function UsersManager({ users, currentId }: { users: U[]; currentId: string }) {
  const [form, setForm] = useState({ email: "", password: "", full_name: "", role: "editor" });
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const update = (id: string, patch: { role?: string; is_active?: boolean }) =>
    start(async () => {
      const r = await updateAdminUser(id, patch);
      r.ok ? (toast("ok", r.message ?? "تم"), router.refresh()) : toast("error", r.error);
    });

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-paper text-xs text-muted">
            <tr>
              <th className="px-4 py-3 text-start">الاسم</th>
              <th className="px-4 py-3 text-start">الدور</th>
              <th className="px-4 py-3 text-start">نشط</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold">{u.full_name || "—"} {u.id === currentId && <span className="text-xs text-muted">(أنت)</span>}</p>
                  <p className="text-xs text-muted" dir="ltr">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <select value={u.role} disabled={u.id === currentId || pending} onChange={(e) => update(u.id, { role: e.target.value })} className={`${inputCls} h-9 w-32`} aria-label="الدور">
                    {ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <Switch checked={u.is_active} disabled={u.id === currentId || pending} onChange={(v) => update(u.id, { is_active: v })} label="نشط" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Card title={<span className="flex items-center gap-2"><UserPlus className="h-4 w-4" /> إضافة مسؤول</span>}>
        <form
          className="grid gap-4 text-sm"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const r = await createAdminUser(form);
              if (r.ok) {
                toast("ok", r.message ?? "تم");
                setForm({ email: "", password: "", full_name: "", role: "editor" });
                router.refresh();
              } else toast("error", r.error);
            });
          }}
        >
          <label className="grid gap-1">الاسم<input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className={inputCls} /></label>
          <label className="grid gap-1">البريد الإلكتروني<input required type="email" dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} /></label>
          <label className="grid gap-1">كلمة مرور مؤقتة (10 أحرف على الأقل)<input required type="password" minLength={10} dir="ltr" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputCls} /></label>
          <label className="grid gap-1">الدور
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputCls}>
              {ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <Btn type="submit" loading={pending}>إضافة</Btn>
          <p className="text-xs text-muted">شارك كلمة المرور المؤقتة مع المسؤول بشكل آمن، واطلب منه تغييرها من صفحة «حسابي».</p>
        </form>
      </Card>
    </div>
  );
}

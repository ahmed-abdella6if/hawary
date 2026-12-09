import Image from "next/image";
import { LoginForm } from "./LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata = { title: "تسجيل الدخول" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/admin") ? sp.next : "/admin";
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy-950 text-white lg:block">
        <div className="absolute inset-0 bg-grid" aria-hidden="true" />
        <p aria-hidden="true" className="font-display-latin absolute -bottom-[0.2em] start-[-0.03em] text-[22rem] leading-none font-black text-transparent [-webkit-text-stroke:2px_rgb(255_255_255/0.08)]">1989</p>
        <div className="relative flex h-full flex-col justify-between p-14">
          <span className="font-display-latin text-sm tracking-[0.3em] text-leaf">AL HAWARY • EST. 1989</span>
          <div>
            <h1 className="text-4xl leading-tight font-bold">لوحة تحكم الهواري</h1>
            <p className="mt-4 max-w-md text-navy-200">إدارة محتوى الموقع والمنتجات والمشروعات وطلبات العملاء من مكان واحد.</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Image src="/brand/logo-full.png" alt="الهواري" width={1060} height={730} className="h-20 w-auto" priority />
          <h2 className="mt-10 text-2xl font-bold">تسجيل الدخول</h2>
          <p className="mt-2 text-sm text-muted">للمسؤولين المصرّح لهم فقط.</p>
          {sp.error === "no_access" && (
            <p role="alert" className="mt-6 border border-danger/30 bg-danger/5 p-3 text-sm text-danger">هذا الحساب ليس له صلاحية الدخول إلى لوحة التحكم.</p>
          )}
          {!isSupabaseConfigured ? (
            <p role="alert" className="mt-6 border border-warning/40 bg-warning/10 p-4 text-sm leading-relaxed">
              لم يتم ربط قاعدة البيانات بعد. أضف متغيرات Supabase في ملف <code dir="ltr">.env.local</code> (راجع README).
            </p>
          ) : (
            <LoginForm next={next} />
          )}
        </div>
      </div>
    </div>
  );
}

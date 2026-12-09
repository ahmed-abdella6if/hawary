import { requireAdmin } from "@/lib/admin/auth";
import { PageTitle } from "@/components/admin/ui";
import { ContactForm } from "./ContactForm";

export const metadata = { title: "بيانات التواصل" };

export default async function ContactAdmin() {
  const { db } = await requireAdmin("admin");
  const { data } = await db.from("contact_info").select("*").eq("id", 1).maybeSingle();
  return (
    <>
      <PageTitle title="بيانات التواصل" description="تظهر في رأس وتذييل الموقع وصفحة تواصل معنا وزر واتساب العائم. التغييرات فورية." />
      {data ? <ContactForm initial={data} /> : <p className="border border-warning/40 bg-warning/10 p-4">لم يتم العثور على صف بيانات التواصل. شغّل ملف seed.sql في Supabase.</p>}
    </>
  );
}

"use client";

import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import type { Field } from "@/lib/fields";
import { FieldInput } from "@/components/admin/FieldInput";
import { Btn, Card, useToast } from "@/components/admin/ui";
import { saveContact } from "../../actions";

const GROUPS: { title: string; fields: Field[] }[] = [
  {
    title: "الهاتف والبريد",
    fields: [
      { name: "phones", type: "text-list", label: "أرقام الهاتف", placeholder: "+20 100 000 0000", help: "الرقم الأول يظهر في رأس الموقع." },
      { name: "whatsapp", type: "tel", label: "رقم واتساب", help: "بصيغة دولية، مثال: +201000000000 — يفعّل زر واتساب العائم، وتُفتح محادثته للعميل بعد إرسال أي نموذج." },
      { name: "email", type: "email", label: "البريد الرسمي" },
      { name: "notify_email", type: "text", label: "بريد استلام إشعارات الطلبات", help: "لا يظهر للزوار. يمكن إضافة أكثر من بريد مفصولة بفاصلة. يتطلب إعداد RESEND_API_KEY." },
    ],
  },
  {
    title: "العناوين والخرائط",
    fields: [
      { name: "address", type: "i18n-textarea", label: "عنوان الشركة", rows: 2 },
      { name: "map_url", type: "url", label: "رابط موقع الشركة على Google Maps" },
      { name: "map_embed_url", type: "url", label: "رابط تضمين الخريطة (Embed)", help: "من Google Maps: مشاركة ← تضمين خريطة ← انسخ قيمة src فقط (تبدأ بـ https://www.google.com/maps/embed)." },
      { name: "maintenance_address", type: "i18n-textarea", label: "عنوان مركز الصيانة", rows: 2 },
      { name: "maintenance_map_url", type: "url", label: "رابط مركز الصيانة على Google Maps" },
    ],
  },
  { title: "مواعيد العمل", fields: [{ name: "working_hours", type: "i18n-textarea", label: "مواعيد العمل", rows: 3, help: "سطر لكل فترة، مثال: السبت – الخميس: 9 ص – 6 م" }] },
  {
    title: "وسائل التواصل الاجتماعي",
    fields: [
      { name: "facebook_url", type: "url", label: "Facebook" },
      { name: "instagram_url", type: "url", label: "Instagram" },
      { name: "linkedin_url", type: "url", label: "LinkedIn" },
      { name: "youtube_url", type: "url", label: "YouTube" },
      { name: "tiktok_url", type: "url", label: "TikTok" },
    ],
  },
];

export function ContactForm({ initial }: { initial: Record<string, unknown> }) {
  const [values, setValues] = useState(initial);
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveContact(values);
          r.ok ? toast("ok", r.message ?? "تم") : toast("error", r.error);
        });
      }}
      className="grid gap-6"
    >
      {GROUPS.map((g) => (
        <Card key={g.title} title={g.title}>
          <div className="grid gap-5">
            {g.fields.map((f) => (
              <FieldInput key={f.name} f={f} values={values} set={(k, v) => setValues((p) => ({ ...p, [k]: v }))} />
            ))}
          </div>
        </Card>
      ))}
      <div className="sticky bottom-0 -mx-4 flex justify-end border-t border-line bg-paper/95 px-4 py-4 backdrop-blur md:-mx-8 md:px-8">
        <Btn type="submit" loading={pending}>
          <Save className="h-4 w-4" /> حفظ ونشر
        </Btn>
      </div>
    </form>
  );
}

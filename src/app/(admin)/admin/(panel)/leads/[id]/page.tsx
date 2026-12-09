import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Phone, Mail, FileVideo, ExternalLink } from "lucide-react";
import { requireAdmin, roleAtLeast } from "@/lib/admin/auth";
import { Card } from "@/components/admin/ui";
import { STATUS_LABEL, TYPE_LABEL, type Lead } from "@/lib/types";
import { SocialIcon } from "@/components/site/SocialIcons";
import { telLink, waLink } from "@/lib/phone";
import { LeadStatusSelect } from "../LeadStatusSelect";
import { LeadNotes, DeleteLeadButton } from "./LeadClient";

export const metadata = { title: "تفاصيل الطلب" };

export default async function LeadDetail({ params }: PageProps<"/admin/leads/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { db, admin, user } = await requireAdmin();
  const { data: lead } = await db.from("leads").select("*").eq("id", id).maybeSingle();
  if (!lead) notFound();
  const l = lead as Lead;
  if (!l.is_read) await db.from("leads").update({ is_read: true }).eq("id", id);

  const [{ data: notes }, { data: history }, signed] = await Promise.all([
    db.from("lead_notes").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
    db.from("lead_status_history").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
    l.attachments?.length ? db.storage.from("lead-attachments").createSignedUrls(l.attachments.map((a) => a.path), 3600) : Promise.resolve({ data: [] as { signedUrl: string }[] }),
  ]);
  const urls = (signed.data ?? []) as { signedUrl: string | null }[];
  const wa = waLink(l.phone, `مرحبًا ${l.full_name}، معك فريق الهواري بخصوص طلبك رقم ${l.ref}`);

  const info: [string, string | null | undefined, boolean?][] = [
    ["الاسم", l.full_name],
    ["الشركة", l.company_name],
    ["الهاتف", l.phone, true],
    ["البريد الإلكتروني", l.email, true],
    ["الموضوع", l.subject],
    ["المنتج", l.product_name],
    ["فئة المنتج", l.product_category],
    ["الموديل", l.product_model],
    ["نوع الموتور / الطلمبة", l.equipment_type],
    ["الكمية", l.quantity],
    ["الموقع", l.location],
    ["لغة النموذج", l.locale === "en" ? "English" : "العربية"],
    ["صفحة الإرسال", l.source_page, true],
  ];

  return (
    <>
      <Link href="/admin/leads" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-navy-900">
        <ArrowRight className="h-4 w-4" /> كل الطلبات
      </Link>

      <div className="mb-8 flex flex-col justify-between gap-6 border border-line bg-white p-6 lg:flex-row lg:items-center">
        <div>
          <p className="text-sm text-muted">
            طلب <span className="font-display-latin font-bold text-navy-900">#{l.ref}</span> · {TYPE_LABEL[l.type]}
          </p>
          <h1 className="mt-1 text-2xl font-bold md:text-3xl">{l.full_name}</h1>
          <p className="mt-1 text-sm text-muted">
            {new Date(l.created_at).toLocaleString("ar-EG", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Cairo" })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LeadStatusSelect id={l.id} status={l.status} large />
          <a href={telLink(l.phone)} className="inline-flex h-11 items-center gap-2 bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800">
            <Phone className="h-4 w-4" /> اتصال
          </a>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 bg-[#25D366] px-4 text-sm font-semibold text-white hover:brightness-95">
              <SocialIcon name="whatsapp" className="h-4 w-4" /> واتساب
            </a>
          )}
          {l.email && (
            <a href={`mailto:${l.email}?subject=${encodeURIComponent(`بخصوص طلبكم رقم ${l.ref} - الهواري`)}`} className="inline-flex h-11 items-center gap-2 border border-line px-4 text-sm font-semibold hover:border-navy-900">
              <Mail className="h-4 w-4" /> بريد
            </a>
          )}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="grid gap-6 xl:col-span-2">
          <Card title="بيانات الطلب">
            <dl className="grid gap-x-8 sm:grid-cols-2">
              {info.filter(([, v]) => v).map(([k, v, ltr]) => (
                <div key={k} className="border-b border-line py-3">
                  <dt className="text-xs text-muted">{k}</dt>
                  <dd className="mt-1 font-medium break-words" dir={ltr ? "ltr" : undefined} style={ltr ? { textAlign: "right" } : undefined}>{v}</dd>
                </div>
              ))}
            </dl>
            {(l.message || l.problem_description) && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-muted">{l.problem_description ? "وصف المشكلة" : "الرسالة"}</h3>
                <p className="mt-2 border-s-4 border-navy-900 bg-paper p-4 leading-relaxed whitespace-pre-wrap">{l.problem_description || l.message}</p>
                {l.problem_description && l.message && <p className="mt-3 bg-paper p-4 whitespace-pre-wrap">{l.message}</p>}
              </div>
            )}
          </Card>

          {l.attachments?.length > 0 && (
            <Card title={`المرفقات (${l.attachments.length})`}>
              <ul className="grid gap-4 sm:grid-cols-3">
                {l.attachments.map((a, i) => {
                  const url = urls[i]?.signedUrl;
                  const isVideo = a.type.startsWith("video/");
                  return (
                    <li key={a.path} className="border border-line">
                      {url ? (
                        isVideo ? (
                          <video src={url} controls preload="metadata" className="aspect-video w-full bg-navy-950" />
                        ) : (
                          <a href={url} target="_blank" rel="noopener noreferrer">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={url} alt={a.name} className="aspect-video w-full object-cover" />
                          </a>
                        )
                      ) : (
                        <div className="flex aspect-video items-center justify-center bg-paper"><FileVideo className="h-8 w-8 text-muted" /></div>
                      )}
                      <div className="flex items-center justify-between gap-2 p-2 text-xs">
                        <span className="truncate" dir="ltr">{a.name}</span>
                        {url && (
                          <a href={url} target="_blank" rel="noopener noreferrer" aria-label="فتح" className="shrink-0 text-muted hover:text-navy-900">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 text-xs text-muted">روابط المرفقات مؤقتة وصالحة لمدة ساعة.</p>
            </Card>
          )}

          <LeadNotes leadId={l.id} notes={notes ?? []} currentUserId={user.id} canDeleteAll={roleAtLeast(admin.role, "admin")} />
        </div>

        <div className="grid content-start gap-6">
          <Card title="سجل الحالة">
            <ol className="relative grid gap-5 border-s border-line ps-5">
              {(history ?? []).map((h) => (
                <li key={h.id} className="relative">
                  <span className="absolute -start-[25px] top-1 h-2.5 w-2.5 bg-navy-900" />
                  <p className="text-sm font-semibold">{h.from_status ? `${STATUS_LABEL[h.from_status as keyof typeof STATUS_LABEL]} ← ${STATUS_LABEL[h.to_status as keyof typeof STATUS_LABEL]}` : `تم الاستلام: ${STATUS_LABEL[h.to_status as keyof typeof STATUS_LABEL]}`}</p>
                  <p className="text-xs text-muted">
                    {new Date(h.created_at).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" })}
                    {h.changed_by_name ? ` · ${h.changed_by_name}` : h.from_status ? "" : " · من الموقع"}
                  </p>
                </li>
              ))}
            </ol>
          </Card>
          {roleAtLeast(admin.role, "admin") && (
            <Card title="منطقة الخطر">
              <p className="mb-4 text-sm text-muted">حذف الطلب نهائيًا مع ملاحظاته ومرفقاته. لا يمكن التراجع.</p>
              <DeleteLeadButton id={l.id} />
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

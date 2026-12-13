import Link from "next/link";
import { Download, Search, Phone, ChevronLeft, ChevronRight, Paperclip } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { applyLeadFilters, readFilters } from "@/lib/admin/leadQuery";
import { PageTitle, inputCls } from "@/components/admin/ui";
import { LEAD_STATUSES, LEAD_TYPES, STATUS_LABEL, TYPE_LABEL, type Lead } from "@/lib/types";
import { SocialIcon } from "@/components/site/SocialIcons";
import { telLink, waLink } from "@/lib/phone";
import { LeadStatusSelect } from "./LeadStatusSelect";

export const metadata = { title: "الطلبات" };
const PER_PAGE = 25;

export default async function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const f = readFilters(sp);
  const page = Math.max(1, Number(sp.page) || 1);
  const { data, count, error } = await applyLeadFilters(db, "id,ref,type,status,full_name,company_name,phone,email,product_name,product_category,equipment_type,attachments,is_read,created_at", f, { count: true })
    .order("created_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (error) console.error(error);
  const leads = (data ?? []) as unknown as Lead[];
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const qs = (extra: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    Object.entries({ ...f, ...extra }).forEach(([k, v]) => v !== undefined && v !== "" && p.set(k, String(v)));
    return p.toString();
  };

  return (
    <>
      <PageTitle
        title="الطلبات والعملاء"
        description={`${total} طلب`}
        actions={
          <a href={`/admin/leads/export?${qs({})}`} className="inline-flex h-11 items-center gap-2 border border-line bg-white px-4 text-sm font-semibold hover:border-navy-900">
            <Download className="h-4 w-4" /> تصدير Excel / CSV
          </a>
        }
      />

      {/* status quick tabs */}
      <div className="scroll-thin mb-4 flex gap-1 overflow-x-auto border-b border-line">
        {[{ k: undefined, l: "الكل" }, ...LEAD_STATUSES.map((k) => ({ k, l: STATUS_LABEL[k] }))].map(({ k, l }) => (
          <Link key={l} href={`/admin/leads?${qs({ status: k, page: undefined })}`} className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap ${f.status === k ? "border-navy-900 text-navy-900" : "border-transparent text-muted hover:text-navy-900"}`}>
            {l}
          </Link>
        ))}
      </div>

      <form className="mb-6 grid gap-3 border border-line bg-white p-4 md:grid-cols-[2fr_1fr_1fr_1fr_auto]" role="search">
        {f.status && <input type="hidden" name="status" value={f.status} />}
        <label className="relative">
          <span className="sr-only">بحث</span>
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={f.q} placeholder="بحث بالاسم أو الهاتف أو رقم الطلب" className={`${inputCls} ps-9`} />
        </label>
        <label>
          <span className="sr-only">نوع الطلب</span>
          <select name="type" defaultValue={f.type ?? ""} className={inputCls}>
            <option value="">كل الأنواع</option>
            {LEAD_TYPES.map((t) => (
              <option key={t} value={t}>{TYPE_LABEL[t]}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          من <input type="date" name="from" defaultValue={f.from} className={inputCls} />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          إلى <input type="date" name="to" defaultValue={f.to} className={inputCls} />
        </label>
        <div className="flex gap-2">
          <button className="h-11 bg-navy-900 px-5 text-sm font-semibold text-white">تطبيق</button>
          <Link href="/admin/leads" className="flex h-11 items-center px-3 text-sm text-muted hover:text-navy-900">مسح</Link>
        </div>
      </form>

      <div className="scroll-thin overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-paper text-start text-xs text-muted">
            <tr>
              <th className="px-4 py-3 text-start font-semibold">#</th>
              <th className="px-4 py-3 text-start font-semibold">العميل</th>
              <th className="px-4 py-3 text-start font-semibold">النوع</th>
              <th className="px-4 py-3 text-start font-semibold">المنتج / الموتور</th>
              <th className="px-4 py-3 text-start font-semibold">التاريخ</th>
              <th className="px-4 py-3 text-start font-semibold">الحالة</th>
              <th className="px-4 py-3 text-start font-semibold">تواصل</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {leads.map((l) => {
              const wa = waLink(l.phone, `مرحبًا ${l.full_name}، معك فريق الهواري بخصوص طلبك رقم ${l.ref}`);
              return (
                <tr key={l.id} className={l.is_read ? "" : "bg-info/[0.03]"}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/leads/${l.id}`} className="font-display-latin font-bold hover:underline">{l.ref}</Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/leads/${l.id}`} className="flex items-center gap-2 font-semibold hover:underline">
                      {!l.is_read && <span className="h-2 w-2 shrink-0 rounded-full bg-info" title="غير مقروء" />}
                      {l.full_name}
                    </Link>
                    <p className="text-xs text-muted" dir="ltr">{l.phone}</p>
                    {l.company_name && <p className="text-xs text-muted">{l.company_name}</p>}
                  </td>
                  <td className="px-4 py-3">
                    {TYPE_LABEL[l.type]}
                    {l.attachments?.length > 0 && <Paperclip className="ms-1 inline h-3.5 w-3.5 text-muted" aria-label="مرفقات" />}
                  </td>
                  <td className="max-w-48 truncate px-4 py-3 text-muted">{l.product_name || l.product_category || l.equipment_type || "—"}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted">
                    {new Date(l.created_at).toLocaleDateString("ar-EG")}
                    <span className="block text-xs">{new Date(l.created_at).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })}</span>
                  </td>
                  <td className="px-4 py-3">
                    <LeadStatusSelect id={l.id} status={l.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <a href={telLink(l.phone)} className="flex h-9 w-9 items-center justify-center border border-line hover:border-navy-900" aria-label={`اتصال ${l.full_name}`}>
                        <Phone className="h-4 w-4" />
                      </a>
                      {wa && (
                        <a href={wa} target="_blank" rel="noopener noreferrer" className="flex h-9 w-9 items-center justify-center border border-line text-[#1da851] hover:border-[#1da851]" aria-label={`واتساب ${l.full_name}`}>
                          <SocialIcon name="whatsapp" className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {leads.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-16 text-center text-muted">
                  لا توجد طلبات مطابقة.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav className="mt-6 flex items-center justify-between text-sm" aria-label="الصفحات">
          <span className="text-muted">صفحة {page} من {pages}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={`/admin/leads?${qs({ page: page - 1 })}`} className="flex h-10 items-center gap-1 border border-line bg-white px-3 hover:border-navy-900">
                <ChevronRight className="h-4 w-4" /> السابق
              </Link>
            )}
            {page < pages && (
              <Link href={`/admin/leads?${qs({ page: page + 1 })}`} className="flex h-10 items-center gap-1 border border-line bg-white px-3 hover:border-navy-900">
                التالي <ChevronLeft className="h-4 w-4" />
              </Link>
            )}
          </div>
        </nav>
      )}
    </>
  );
}

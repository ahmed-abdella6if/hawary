import Link from "next/link";
import { Inbox, Sparkles, PhoneCall, Loader, CheckCircle2, Package, FolderKanban, ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { Card, PageTitle, Badge, STATUS_STYLE } from "@/components/admin/ui";
import { LeadsOverTime, StatusDonut, TypeBars } from "@/components/admin/Charts";
import { LEAD_STATUSES, LEAD_TYPES, STATUS_LABEL, TYPE_LABEL, type Lead } from "@/lib/types";

export const metadata = { title: "لوحة المعلومات" };

type Stats = {
  total: number; unread: number; by_status: Record<string, number>; by_type: Record<string, number>;
  products: number; products_published: number; projects: number; projects_published: number; per_day: { day: string; count: number }[];
};

export default async function Overview({ searchParams }: PageProps<"/admin">) {
  const { db, admin } = await requireAdmin();
  const sp = await searchParams;
  const [{ data: stats, error }, { data: recent }, { data: history }] = await Promise.all([
    db.rpc("dashboard_stats", { days: 30 }),
    db.from("leads").select("id,ref,full_name,phone,type,status,created_at,is_read").order("created_at", { ascending: false }).limit(8),
    db.from("lead_status_history").select("id,lead_id,from_status,to_status,changed_by_name,created_at,lead:leads(ref,full_name)").order("created_at", { ascending: false }).limit(8),
  ]);
  if (error) console.error(error);
  const s: Stats = stats ?? { total: 0, unread: 0, by_status: {}, by_type: {}, products: 0, products_published: 0, projects: 0, projects_published: 0, per_day: [] };

  const kpis = [
    { label: "إجمالي الطلبات", value: s.total, Icon: Inbox, href: "/admin/leads" },
    { label: "طلبات جديدة", value: s.by_status.new ?? 0, Icon: Sparkles, href: "/admin/leads?status=new", accent: true },
    { label: "تم التواصل", value: s.by_status.contacted ?? 0, Icon: PhoneCall, href: "/admin/leads?status=contacted" },
    { label: "قيد التنفيذ", value: s.by_status.in_progress ?? 0, Icon: Loader, href: "/admin/leads?status=in_progress" },
    { label: "مكتملة", value: s.by_status.completed ?? 0, Icon: CheckCircle2, href: "/admin/leads?status=completed" },
    { label: "المنتجات", value: s.products, sub: `${s.products_published} منشور`, Icon: Package, href: "/admin/products" },
    { label: "المشروعات", value: s.projects, sub: `${s.projects_published} منشور`, Icon: FolderKanban, href: "/admin/projects" },
  ];

  return (
    <>
      <PageTitle title={`أهلًا ${admin.full_name ?? ""}`} description="نظرة عامة على نشاط الموقع وطلبات العملاء." />
      {sp.error === "forbidden" && <p className="mb-6 border border-warning/40 bg-warning/10 p-3 text-sm">ليست لديك صلاحية لفتح الصفحة المطلوبة.</p>}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {kpis.map(({ label, value, Icon, href, accent, sub }) => (
          <Link key={label} href={href} className={`group border p-5 transition-colors ${accent ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white hover:border-navy-900"}`}>
            <div className="flex items-center justify-between">
              <span className={`text-sm ${accent ? "text-navy-200" : "text-muted"}`}>{label}</span>
              <Icon className={`h-4 w-4 ${accent ? "text-leaf" : "text-navy-300"}`} />
            </div>
            <p className="font-display-latin mt-3 text-3xl font-black">{value}</p>
            {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="الطلبات خلال آخر 30 يومًا" className="xl:col-span-2">
          <LeadsOverTime data={s.per_day} />
        </Card>
        <Card title="توزيع حالات الطلبات">
          <StatusDonut data={LEAD_STATUSES.map((k) => ({ key: k, label: STATUS_LABEL[k], value: s.by_status[k] ?? 0 }))} />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="أحدث الطلبات" className="xl:col-span-2" actions={<Link href="/admin/leads" className="flex items-center gap-1 text-sm font-semibold">عرض الكل <ArrowLeft className="h-4 w-4" /></Link>}>
          {recent?.length ? (
            <ul className="-my-2 divide-y divide-line">
              {(recent as Lead[]).map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/leads/${l.id}`} className="flex items-center justify-between gap-4 py-3 hover:bg-paper">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-semibold">
                        {!l.is_read && <span className="h-2 w-2 rounded-full bg-info" aria-label="غير مقروء" />}
                        <span className="truncate">{l.full_name}</span>
                      </p>
                      <p className="text-xs text-muted">#{l.ref} · {TYPE_LABEL[l.type]} · <span dir="ltr">{l.phone}</span></p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <Badge className={STATUS_STYLE[l.status]}>{STATUS_LABEL[l.status]}</Badge>
                      <span className="text-xs text-muted">{new Date(l.created_at).toLocaleDateString("ar-EG")}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-muted">لا توجد طلبات بعد. ستظهر هنا فور إرسالها من نماذج الموقع.</p>
          )}
        </Card>
        <div className="grid gap-6">
          <Card title="أنواع الاستفسارات">
            <TypeBars data={LEAD_TYPES.map((k) => ({ label: TYPE_LABEL[k], value: s.by_type[k] ?? 0 }))} />
          </Card>
          <Card title="آخر النشاطات">
            {history?.length ? (
              <ul className="grid gap-3 text-sm">
                {history.map((h) => {
                  const lead = (Array.isArray(h.lead) ? h.lead[0] : h.lead) as { ref: number; full_name: string } | null;
                  return (
                    <li key={h.id} className="flex gap-3">
                      <span className="mt-1.5 h-2 w-2 shrink-0 bg-leaf-600" />
                      <span>
                        <Link href={`/admin/leads/${h.lead_id}`} className="font-semibold hover:underline">#{lead?.ref} {lead?.full_name}</Link>{" "}
                        {h.from_status ? <>تغيرت الحالة إلى «{STATUS_LABEL[h.to_status as keyof typeof STATUS_LABEL]}»{h.changed_by_name ? ` بواسطة ${h.changed_by_name}` : ""}</> : "طلب جديد من الموقع"}
                        <span className="block text-xs text-muted">{new Date(h.created_at).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" })}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted">لا يوجد نشاط بعد.</p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

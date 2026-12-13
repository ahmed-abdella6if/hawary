import { getAdmin } from "@/lib/admin/auth";
import { applyLeadFilters, readFilters } from "@/lib/admin/leadQuery";
import { STATUS_LABEL, TYPE_LABEL, type Lead } from "@/lib/types";

export const dynamic = "force-dynamic";

const COLS: [keyof Lead | "attachments_count", string][] = [
  ["ref", "رقم الطلب"], ["created_at", "التاريخ"], ["type", "النوع"], ["status", "الحالة"], ["full_name", "الاسم"],
  ["company_name", "الشركة"], ["phone", "الهاتف"], ["email", "البريد"], ["subject", "الموضوع"], ["product_name", "المنتج"],
  ["product_category", "فئة المنتج"], ["product_model", "الموديل"], ["equipment_type", "نوع الموتور"], ["quantity", "الكمية"],
  ["location", "الموقع"], ["message", "الرسالة"], ["problem_description", "وصف المشكلة"], ["attachments_count", "عدد المرفقات"], ["source_page", "صفحة المصدر"],
];

/** Neutralise spreadsheet formula injection and quote for CSV. */
function cell(v: unknown) {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  const ctx = await getAdmin();
  if (!ctx?.admin) return new Response("Unauthorized", { status: 401 });
  const url = new URL(req.url);
  const f = readFilters(Object.fromEntries(url.searchParams));
  const { data, error } = await applyLeadFilters(ctx.db, "*", f).order("created_at", { ascending: false }).limit(10000);
  if (error) return new Response("Error", { status: 500 });

  const rows = ((data ?? []) as unknown as Lead[]).map((l) =>
    COLS.map(([k]) => {
      if (k === "attachments_count") return cell(l.attachments?.length ?? 0);
      if (k === "created_at") return cell(new Date(l.created_at).toLocaleString("en-GB", { timeZone: "Africa/Cairo" }));
      if (k === "type") return cell(TYPE_LABEL[l.type]);
      if (k === "status") return cell(STATUS_LABEL[l.status]);
      return cell(l[k as keyof Lead]);
    }).join(","),
  );
  // UTF-8 BOM so Excel shows Arabic correctly.
  const csv = "﻿" + [COLS.map(([, h]) => cell(h)).join(","), ...rows].join("\r\n");
  const name = `alhawary-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

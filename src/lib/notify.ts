import "server-only";
import { SITE_URL } from "./supabase/env";
import { TYPE_LABEL, type LeadType } from "./types";

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Optional e-mail alert for new leads via Resend. Silently skipped when not configured. */
export async function notifyNewLead(lead: { id: string; ref: number; type: LeadType; full_name: string; phone: string; email?: string | null } & Record<string, unknown>, to?: string | null) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.LEAD_NOTIFY_FROM;
  const recipient = to || process.env.LEAD_NOTIFY_TO;
  if (!key || !from || !recipient) return;

  const rows: [string, unknown][] = [
    ["النوع", TYPE_LABEL[lead.type]],
    ["الاسم", lead.full_name],
    ["الشركة", lead.company_name],
    ["الهاتف", lead.phone],
    ["البريد", lead.email],
    ["المنتج", lead.product_name ?? lead.product_category],
    ["الموديل", lead.product_model],
    ["الكمية", lead.quantity],
    ["الموقع", lead.location],
    ["الرسالة", lead.message ?? lead.problem_description],
  ];
  const html = `<div dir="rtl" style="font-family:Arial,sans-serif;color:#0d2e3f">
    <h2 style="margin:0 0 12px">طلب جديد #${lead.ref} — ${esc(TYPE_LABEL[lead.type])}</h2>
    <table cellpadding="6" style="border-collapse:collapse">${rows
      .filter(([, v]) => v)
      .map(([k, v]) => `<tr><td style="color:#557080;white-space:nowrap">${k}</td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`)
      .join("")}</table>
    <p><a href="${SITE_URL}/admin/leads/${lead.id}" style="background:#0d2e3f;color:#fff;padding:10px 16px;text-decoration:none;display:inline-block">فتح الطلب في لوحة التحكم</a></p>
  </div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: recipient.split(",").map((s) => s.trim()), subject: `طلب جديد #${lead.ref}: ${TYPE_LABEL[lead.type]} — ${lead.full_name}`, html }),
    });
    if (!res.ok) console.error("[notify] resend", res.status, await res.text());
  } catch (e) {
    console.error("[notify]", e);
  }
}

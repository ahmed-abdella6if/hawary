import type { Dictionary } from "@/lib/i18n/dictionaries";

type F = Dictionary["forms"];
type LeadType = "general" | "quote" | "maintenance" | "product";

// wa.me links break when the URL gets too long; the full text is always in the dashboard.
const MAX_VALUE = 700;

/** The WhatsApp message the customer sends after submitting a form: one "label: value" line per filled field. */
export function leadWhatsAppText({ type, t, values, ref, photos = 0 }: {
  type: LeadType; t: F; values: Record<string, unknown>; ref: number | null; photos?: number;
}) {
  const title = type === "product" ? t.inquiryAbout : t.tabs[type];
  const fields: [string, string][] = [
    ["full_name", t.fullName],
    ["company_name", t.companyName],
    ["phone", t.phone],
    ["email", t.email],
    ["subject", t.subject],
    ["product_category", t.productCategory],
    ["product_model", t.productModel],
    ["quantity", t.quantity],
    ["location", type === "maintenance" ? t.workLocation : t.projectLocation],
    ["equipment_type", t.equipmentType],
    ["problem_description", t.problem],
    ["message", type === "quote" ? t.details : t.message],
  ];
  const lines = [`*${title}${type === "product" ? `: ${values.product_name}` : ""}*`];
  if (ref) lines.push(`${t.reference}: ${ref}`);
  lines.push("");
  for (const [key, label] of fields) {
    const v = String(values[key] ?? "").trim();
    if (v) lines.push(`${label}: ${v.length > MAX_VALUE ? `${Array.from(v).slice(0, MAX_VALUE).join("")}…` : v}`);
  }
  if (photos) lines.push(`${t.photosAttached}: ${photos}`);
  return lines.join("\n");
}

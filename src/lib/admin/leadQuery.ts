import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { LEAD_STATUSES, LEAD_TYPES } from "@/lib/types";

export type LeadFilters = { q?: string; status?: string; type?: string; from?: string; to?: string; unread?: string };

export function readFilters(sp: Record<string, string | string[] | undefined>): LeadFilters {
  const g = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).trim() : undefined) || undefined;
  return { q: g("q"), status: g("status"), type: g("type"), from: g("from"), to: g("to"), unread: g("unread") };
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Apply list filters to a leads query. All values are validated before use. */
export function applyLeadFilters(db: SupabaseClient, select: string, f: LeadFilters, opts: { count?: boolean } = {}) {
  let q = db.from("leads").select(select, opts.count ? { count: "exact" } : undefined);
  if (f.status && (LEAD_STATUSES as readonly string[]).includes(f.status)) q = q.eq("status", f.status);
  if (f.type && (LEAD_TYPES as readonly string[]).includes(f.type)) q = q.eq("type", f.type);
  if (f.from && DATE.test(f.from)) q = q.gte("created_at", `${f.from}T00:00:00+02:00`);
  if (f.to && DATE.test(f.to)) q = q.lte("created_at", `${f.to}T23:59:59.999+02:00`);
  if (f.unread === "1") q = q.eq("is_read", false);
  if (f.q) {
    // strip characters that have meaning in PostgREST filter syntax
    const term = f.q.replace(/[%,()*\\:."']/g, " ").trim().slice(0, 60);
    if (term) {
      const digits = term.replace(/\D/g, "");
      const ors = [`full_name.ilike.*${term}*`, `company_name.ilike.*${term}*`, `email.ilike.*${term}*`];
      if (digits.length >= 3) ors.push(`phone.ilike.*${digits}*`);
      if (/^\d+$/.test(term)) ors.push(`ref.eq.${term}`);
      q = q.or(ors.join(","));
    }
  }
  return q;
}

/** Field definitions shared by the CMS content editor and the entity (CRUD) editor. */

export type RelationSource = "brands" | "product_categories" | "project_categories";

type Base = { name: string; label: string; help?: string; required?: boolean };

export type Field =
  | (Base & { type: "text" | "url" | "slug" | "email" | "tel"; placeholder?: string })
  | (Base & { type: "number"; min?: number; max?: number })
  | (Base & { type: "i18n" })
  | (Base & { type: "i18n-textarea"; rows?: number })
  | (Base & { type: "boolean" })
  | (Base & { type: "image"; folder?: string })
  | (Base & { type: "images"; folder?: string; max?: number })
  | (Base & { type: "select"; source: RelationSource })
  | (Base & { type: "multi-select"; source: RelationSource })
  | (Base & { type: "specs" })
  | (Base & { type: "models" })
  | (Base & { type: "text-list"; placeholder?: string })
  | (Base & { type: "repeater"; fields: Field[]; itemLabel: string; max?: number });

export type Spec = { label_ar: string; label_en: string; value: string };
export type Model = { name: string; details: string };

/** Database column names produced by a field. */
export function columnsOf(f: Field): string[] {
  if (f.type === "i18n" || f.type === "i18n-textarea") return [`${f.name}_ar`, `${f.name}_en`];
  return [f.name];
}

const str = (v: unknown, max = 20000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const SAFE_URL = /^(https?:\/\/|\/|mailto:|tel:|#)/i;

function cleanUrl(v: unknown): string | null {
  const s = str(v, 2000);
  if (!s) return null;
  return SAFE_URL.test(s) ? s : null;
}

/**
 * Coerce untrusted form data into the exact shape expected for each field.
 * Unknown keys are dropped, so callers can never write columns that are not declared.
 */
export function sanitize(fields: Field[], input: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    switch (f.type) {
      case "i18n":
      case "i18n-textarea":
        for (const c of columnsOf(f)) out[c] = str(input[c], f.type === "i18n" ? 400 : 20000) || null;
        break;
      case "text":
      case "email":
      case "tel":
        out[f.name] = str(input[f.name], 400) || null;
        break;
      case "slug":
        out[f.name] = str(input[f.name], 120)
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, "-")
          .replace(/-+/g, "-")
          .replace(/^-|-$/g, "");
        break;
      case "url":
      case "image":
        out[f.name] = cleanUrl(input[f.name]);
        break;
      case "number": {
        const n = Number(input[f.name]);
        out[f.name] = Number.isFinite(n) && String(input[f.name] ?? "").trim() !== "" ? Math.round(n) : null;
        break;
      }
      case "boolean":
        out[f.name] = input[f.name] === true || input[f.name] === "true" || input[f.name] === "on";
        break;
      case "select":
        out[f.name] = /^[0-9a-f-]{36}$/i.test(str(input[f.name])) ? str(input[f.name]) : null;
        break;
      case "multi-select":
        out[f.name] = [...new Set((Array.isArray(input[f.name]) ? (input[f.name] as unknown[]) : []).map((v) => str(v)))]
          .filter((v) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v))
          .slice(0, 50);
        break;
      case "images":
        out[f.name] = (Array.isArray(input[f.name]) ? (input[f.name] as unknown[]) : [])
          .map(cleanUrl)
          .filter((u): u is string => !!u)
          .slice(0, f.max ?? 24);
        break;
      case "text-list":
        out[f.name] = (Array.isArray(input[f.name]) ? (input[f.name] as unknown[]) : [])
          .map((v) => str(v, 200))
          .filter(Boolean)
          .slice(0, 12);
        break;
      case "specs":
        out[f.name] = (Array.isArray(input[f.name]) ? (input[f.name] as Record<string, unknown>[]) : [])
          .map((s) => ({ label_ar: str(s?.label_ar, 200), label_en: str(s?.label_en, 200), value: str(s?.value, 400) }))
          .filter((s) => (s.label_ar || s.label_en) && s.value)
          .slice(0, 60);
        break;
      case "models":
        out[f.name] = (Array.isArray(input[f.name]) ? (input[f.name] as Record<string, unknown>[]) : [])
          .map((m) => ({ name: str(m?.name, 120), details: str(m?.details, 600) }))
          .filter((m) => m.name)
          .slice(0, 80);
        break;
      case "repeater":
        out[f.name] = (Array.isArray(input[f.name]) ? (input[f.name] as Record<string, unknown>[]) : [])
          .slice(0, f.max ?? 40)
          .map((item) => sanitize(f.fields, item ?? {}));
        break;
    }
  }
  return out;
}

/** Validate required fields after sanitizing. Returns a list of missing field labels. */
export function missingRequired(fields: Field[], data: Record<string, unknown>): string[] {
  const missing: string[] = [];
  for (const f of fields) {
    if (!f.required) continue;
    // bilingual fields only require the Arabic value; English falls back to it
    const cols = f.type === "i18n" || f.type === "i18n-textarea" ? [`${f.name}_ar`] : columnsOf(f);
    const empty = cols.some((c) => {
      const v = data[c];
      return v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);
    });
    if (empty) missing.push(f.label);
  }
  return missing;
}

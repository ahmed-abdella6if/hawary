export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ar";

export const isLocale = (v: string | undefined | null): v is Locale => !!v && (locales as readonly string[]).includes(v);
export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");
export const otherLocale = (l: Locale): Locale => (l === "ar" ? "en" : "ar");

/** Pick the localized value of a bilingual record field: pick(row, "title", "ar") → row.title_ar (falls back to the other language). */
export function pick(obj: Record<string, unknown> | null | undefined, field: string, locale: Locale): string {
  if (!obj) return "";
  const primary = obj[`${field}_${locale}`];
  if (typeof primary === "string" && primary.trim()) return primary;
  const fallback = obj[`${field}_${otherLocale(locale)}`];
  return typeof fallback === "string" ? fallback : "";
}

/** Split a multi-line CMS field into list items. */
export function lines(text: string | null | undefined): string[] {
  return (text ?? "")
    .split(/\r?\n/)
    .map((s) => s.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

export function localizedPath(locale: Locale, path = "") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean === "/" ? "" : clean}`;
}

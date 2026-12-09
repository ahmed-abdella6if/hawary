/** Normalise an Egyptian / international phone number for wa.me links (digits only, with country code). */
export function toWhatsAppNumber(raw: string | null | undefined, defaultCountry = "20"): string | null {
  if (!raw) return null;
  let d = raw.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) return d.slice(1);
  if (d.startsWith("00")) return d.slice(2);
  if (d.startsWith("0")) d = defaultCountry + d.slice(1);
  return d.length >= 8 ? d : null;
}

export function waLink(raw: string | null | undefined, text?: string) {
  const n = toWhatsAppNumber(raw);
  if (!n) return null;
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export const telLink = (raw: string) => `tel:${raw.replace(/[^\d+]/g, "")}`;

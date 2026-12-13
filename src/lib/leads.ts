import { z } from "zod";

export const ATTACHMENT_RULES = {
  maxFiles: 3,
  image: { types: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"], max: 10 * 1024 * 1024 },
  video: { types: ["video/mp4", "video/quicktime", "video/webm", "video/3gpp"], max: 50 * 1024 * 1024 },
};

export function attachmentAllowed(type: string, size: number): "ok" | "type" | "size" {
  const kind = ATTACHMENT_RULES.image.types.includes(type) ? "image" : ATTACHMENT_RULES.video.types.includes(type) ? "video" : null;
  if (!kind) return "type";
  return size > 0 && size <= ATTACHMENT_RULES[kind].max ? "ok" : "size";
}

export const PHONE_RE = /^\+?[0-9 ()-]{7,20}$/;

const opt = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

const base = {
  clientKey: z.string().uuid(),
  locale: z.enum(["ar", "en"]).default("ar"),
  sourcePage: opt(300),
  website: z.string().max(0).optional(), // honeypot — must stay empty
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().regex(PHONE_RE),
  email: z
    .string()
    .trim()
    .max(160)
    .email()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
};

export const leadSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("general"), ...base, subject: opt(200), message: z.string().trim().min(5).max(5000) }),
  z.object({
    type: z.literal("quote"), ...base,
    company_name: opt(160), product_category: opt(120), product_model: opt(200), quantity: opt(60), location: opt(200), message: opt(5000),
  }),
  z.object({
    type: z.literal("maintenance"), ...base,
    company_name: opt(160), equipment_type: opt(120), product_model: opt(120), problem_description: z.string().trim().min(5).max(5000),
    location: z.string().trim().min(2).max(200),
    attachments: z
      .array(z.object({ path: z.string().max(300), name: z.string().max(200), type: z.string().max(80), size: z.number().int().positive() }))
      .max(ATTACHMENT_RULES.maxFiles)
      .default([]),
  }),
  z.object({ type: z.literal("product"), ...base, product_id: z.string().uuid().optional().nullable(), product_name: opt(200), message: z.string().trim().min(5).max(5000) }),
]);

export type LeadInput = z.input<typeof leadSchema>;

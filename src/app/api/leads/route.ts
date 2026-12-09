import { NextResponse, after } from "next/server";
import { createHash } from "node:crypto";
import { getServiceClient } from "@/lib/supabase/server";
import { leadSchema, attachmentAllowed } from "@/lib/leads";
import { notifyNewLead } from "@/lib/notify";
import type { LeadType } from "@/lib/types";

const RATE_WINDOW_MIN = 10;
const RATE_MAX = 5;

function clientIp(req: Request) {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = leadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "validation", fields: parsed.error.issues.map((i) => i.path.join(".")) }, { status: 400 });
  }
  const input = parsed.data;

  // Honeypot filled → pretend success, store nothing.
  if (input.website) return NextResponse.json({ ok: true, ref: null });

  let db;
  try {
    db = getServiceClient();
  } catch (e) {
    console.error("[leads] service client", e);
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }

  // Idempotency: the same form submission (clientKey) is stored once, even if the user double-clicks or retries.
  const existing = await db.from("leads").select("ref").eq("client_key", input.clientKey).maybeSingle();
  if (existing.data) return NextResponse.json({ ok: true, ref: existing.data.ref, duplicate: true });

  const ipHash = createHash("sha256").update(`${process.env.LEAD_IP_SALT ?? ""}:${clientIp(req)}`).digest("hex");
  const since = new Date(Date.now() - RATE_WINDOW_MIN * 60_000).toISOString();
  const { count } = await db.from("leads").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since);
  if ((count ?? 0) >= RATE_MAX) return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });

  const row: Record<string, unknown> = {
    type: input.type as LeadType,
    full_name: input.full_name,
    phone: input.phone,
    email: input.email,
    locale: input.locale,
    source_page: input.sourcePage,
    client_key: input.clientKey,
    ip_hash: ipHash,
    user_agent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
  };

  switch (input.type) {
    case "general":
      Object.assign(row, { subject: input.subject, message: input.message });
      break;
    case "quote":
      Object.assign(row, {
        company_name: input.company_name, product_category: input.product_category, product_model: input.product_model,
        quantity: input.quantity, location: input.location, message: input.message,
      });
      break;
    case "maintenance": {
      // Only accept files that were uploaded into this submission's own folder and really exist.
      const prefix = `pending/${input.clientKey}/`;
      const { data: files } = await db.storage.from("lead-attachments").list(`pending/${input.clientKey}`, { limit: 10 });
      const present = new Set((files ?? []).map((f) => prefix + f.name));
      const attachments = input.attachments.filter((a) => a.path.startsWith(prefix) && present.has(a.path) && attachmentAllowed(a.type, a.size) === "ok");
      Object.assign(row, {
        company_name: input.company_name, equipment_type: input.equipment_type, product_model: input.product_model,
        problem_description: input.problem_description, location: input.location, attachments,
      });
      break;
    }
    case "product": {
      let productName = input.product_name;
      if (input.product_id) {
        const { data: p } = await db.from("products").select("id,name_ar,name_en").eq("id", input.product_id).maybeSingle();
        if (p) productName = input.locale === "en" ? p.name_en : p.name_ar;
      }
      Object.assign(row, { product_id: input.product_id ?? null, product_name: productName, message: input.message });
      break;
    }
  }

  const { data, error } = await db.from("leads").insert(row).select("id,ref").single();
  if (error) {
    if (error.code === "23505") {
      const again = await db.from("leads").select("ref").eq("client_key", input.clientKey).maybeSingle();
      return NextResponse.json({ ok: true, ref: again.data?.ref ?? null, duplicate: true });
    }
    console.error("[leads] insert", error);
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }

  after(async () => {
    const { data: info } = await db.from("contact_info").select("notify_email").eq("id", 1).maybeSingle();
    await notifyNewLead({ ...row, id: data.id, ref: data.ref } as never, info?.notify_email);
  });

  return NextResponse.json({ ok: true, ref: data.ref });
}

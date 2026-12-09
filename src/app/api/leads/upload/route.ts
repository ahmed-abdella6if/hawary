import { NextResponse } from "next/server";
import { z } from "zod";
import { getServiceClient } from "@/lib/supabase/server";
import { ATTACHMENT_RULES, attachmentAllowed } from "@/lib/leads";

/**
 * Issues a one-time signed upload URL for a maintenance-request attachment.
 * Files go straight from the browser to the private `lead-attachments` bucket,
 * so large videos never pass through the serverless function.
 */
const body = z.object({
  clientKey: z.string().uuid(),
  name: z.string().min(1).max(200),
  type: z.string().max(80),
  size: z.number().int().positive(),
});

const EXT: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "image/heif": "heif",
  "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm", "video/3gpp": "3gp",
};

export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { clientKey, type, size } = parsed.data;

  const check = attachmentAllowed(type, size);
  if (check !== "ok") return NextResponse.json({ error: check }, { status: 400 });

  try {
    const db = getServiceClient();
    const folder = `pending/${clientKey}`;
    const { data: existing } = await db.storage.from("lead-attachments").list(folder, { limit: 10 });
    if ((existing?.length ?? 0) >= ATTACHMENT_RULES.maxFiles) return NextResponse.json({ error: "too_many" }, { status: 400 });

    const path = `${folder}/${crypto.randomUUID()}.${EXT[type]}`;
    const { data, error } = await db.storage.from("lead-attachments").createSignedUploadUrl(path);
    if (error || !data) throw error;
    return NextResponse.json({ path: data.path, token: data.token });
  } catch (e) {
    console.error("[leads/upload]", e);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}

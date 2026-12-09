import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin/auth";
import { getUnread } from "@/lib/admin/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const ctx = await getAdmin();
  if (!ctx?.admin) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await getUnread(ctx.db), { headers: { "Cache-Control": "private, no-store" } });
}

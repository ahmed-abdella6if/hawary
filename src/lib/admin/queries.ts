import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function getUnread(db: SupabaseClient) {
  const [{ count }, { data }] = await Promise.all([
    db.from("leads").select("id", { count: "exact", head: true }).eq("is_read", false),
    db.from("leads").select("id,ref,full_name,type,created_at").eq("is_read", false).order("created_at", { ascending: false }).limit(6),
  ]);
  return { count: count ?? 0, latest: data ?? [] };
}

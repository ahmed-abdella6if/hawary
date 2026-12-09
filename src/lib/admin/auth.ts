import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createSessionClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type AdminRole = "owner" | "admin" | "editor";
export type AdminProfile = { id: string; email: string; full_name: string | null; role: AdminRole; is_active: boolean };
export type AdminContext = { user: User; admin: AdminProfile; db: SupabaseClient };

const RANK: Record<AdminRole, number> = { editor: 1, admin: 2, owner: 3 };
export const roleAtLeast = (role: AdminRole, min: AdminRole) => RANK[role] >= RANK[min];

/** Resolve the signed-in administrator (cached per request). Returns null if not an active admin. */
export const getAdmin = cache(async (): Promise<AdminContext | { user: User | null; admin: null; db: SupabaseClient } | null> => {
  if (!isSupabaseConfigured) return null;
  const db = await createSessionClient();
  const { data } = await db.auth.getUser();
  if (!data.user) return { user: null, admin: null, db };
  const { data: admin } = await db.from("admin_users").select("id,email,full_name,role,is_active").eq("id", data.user.id).maybeSingle();
  if (!admin || !admin.is_active) return { user: data.user, admin: null, db };
  return { user: data.user, admin: admin as AdminProfile, db };
});

/** For pages: redirect away unless the visitor is an active admin with at least `min` role. */
export async function requireAdmin(min: AdminRole = "editor"): Promise<AdminContext> {
  const ctx = await getAdmin();
  if (!ctx || !ctx.user) redirect("/admin/login");
  if (!ctx.admin) redirect("/admin/login?error=no_access");
  if (!roleAtLeast(ctx.admin.role, min)) redirect("/admin?error=forbidden");
  return ctx as AdminContext;
}

/** For server actions: throw instead of redirecting. */
export async function assertAdmin(min: AdminRole = "editor"): Promise<AdminContext> {
  const ctx = await getAdmin();
  if (!ctx?.user || !ctx.admin) throw new Error("UNAUTHORIZED");
  if (!roleAtLeast(ctx.admin.role, min)) throw new Error("FORBIDDEN");
  return ctx as AdminContext;
}

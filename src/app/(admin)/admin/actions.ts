"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { SITE_DATA_TAG } from "@/lib/data";
import { redirect } from "next/navigation";
import { assertAdmin } from "@/lib/admin/auth";
import { ENTITIES, isEntityKey } from "@/lib/entities";
import { SECTION_MAP, HOME_ORDER } from "@/lib/content-schema";
import { missingRequired, sanitize, type Field } from "@/lib/fields";
import { createSessionClient, getServiceClient } from "@/lib/supabase/server";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/types";

export type ActionResult = { ok: true; id?: string; message?: string } | { ok: false; error: string };

const fail = (e: unknown): ActionResult => {
  const msg = e instanceof Error ? e.message : String(e);
  if (msg === "UNAUTHORIZED") return { ok: false, error: "انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى." };
  if (msg === "FORBIDDEN") return { ok: false, error: "ليست لديك صلاحية لتنفيذ هذا الإجراء." };
  console.error("[admin action]", e);
  return { ok: false, error: "حدث خطأ غير متوقع. حاول مرة أخرى." };
};

function dbError(error: { code?: string; message: string }): ActionResult {
  if (error.code === "23505") return { ok: false, error: "القيمة مستخدمة بالفعل (غالبًا الرابط Slug). اختر قيمة أخرى." };
  if (error.code === "23514") return { ok: false, error: "إحدى القيم غير صالحة. راجع الحقول وحاول مرة أخرى." };
  if (error.code === "PGRST204") return { ok: false, error: "قاعدة البيانات تحتاج تحديثًا: شغّل آخر ملف من مجلد supabase/patches في Supabase ثم حاول مرة أخرى." };
  if (error.code === "42501") return { ok: false, error: "ليست لديك صلاحية لتنفيذ هذا الإجراء." };
  console.error("[admin db]", error);
  return { ok: false, error: error.message };
}

/** Public pages are ISR-cached; purge everything after any content change so edits go live immediately. */
function refreshSite() {
  revalidateTag(SITE_DATA_TAG, { expire: 0 });
  revalidatePath("/", "layout");
}

// ------------------------------------------------------------------ session
export async function signOut() {
  const db = await createSessionClient();
  await db.auth.signOut();
  redirect("/admin/login");
}

// ----------------------------------------------------------------- entities
/** URL slug from the English (or Latin) name; random fallback for Arabic-only names. */
function autoSlug(input: Record<string, unknown>, data: Record<string, unknown>) {
  const src = [input.slug, data.name_en, data.title_en, data.name].find((v) => typeof v === "string" && /[a-z0-9]/i.test(v)) as string | undefined;
  const s = (src ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return s || `item-${Date.now().toString(36)}`;
}

export async function saveEntity(entity: string, id: string | null, input: Record<string, unknown>): Promise<ActionResult> {
  try {
    if (!isEntityKey(entity)) return { ok: false, error: "نوع غير معروف" };
    const { db } = await assertAdmin("editor");
    const def = ENTITIES[entity];
    const data = sanitize(def.fields, input);
    const missing = missingRequired(def.fields, data);
    if (missing.length) return { ok: false, error: `الحقول المطلوبة: ${missing.join("، ")}` };
    if (typeof data.slug === "string" && !data.slug) return { ok: false, error: "الرابط (Slug) مطلوب بحروف إنجليزية" };
    // English is optional for the owner: fall back to the Arabic text (several *_en columns are NOT NULL).
    for (const f of def.fields) {
      if ((f.type === "i18n" || f.type === "i18n-textarea") && !data[`${f.name}_en`] && data[`${f.name}_ar`]) data[`${f.name}_en`] = data[`${f.name}_ar`];
    }

    let row: { id: string } | null = null;
    if (id) {
      const r = await db.from(def.table).update(data).eq("id", id).select("id").single();
      if (r.error) return dbError(r.error);
      row = r.data;
    } else {
      // Editors without a slug field get one generated automatically (from the English name when possible).
      const auto = !("slug" in data);
      const baseSlug = auto ? autoSlug(input, data) : String(data.slug);
      for (let attempt = 0; attempt < 4; attempt++) {
        const slug = attempt === 0 ? baseSlug : `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
        const r = await db.from(def.table).insert({ ...data, slug }).select("id").single();
        if (!r.error) {
          row = r.data;
          break;
        }
        if (!(auto && r.error.code === "23505")) return dbError(r.error);
      }
      if (!row) return { ok: false, error: "تعذر الحفظ. حاول مرة أخرى." };
    }
    refreshSite();
    revalidatePath(`/admin/${entity}`);
    return { ok: true, id: row.id, message: "تم الحفظ بنجاح" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteEntity(entity: string, id: string): Promise<ActionResult> {
  try {
    if (!isEntityKey(entity)) return { ok: false, error: "نوع غير معروف" };
    const { db } = await assertAdmin("admin");
    const { error } = await db.from(ENTITIES[entity].table).delete().eq("id", id);
    if (error) return dbError(error);
    refreshSite();
    revalidatePath(`/admin/${entity}`);
    return { ok: true, message: "تم الحذف" };
  } catch (e) {
    return fail(e);
  }
}

export async function toggleEntity(entity: string, id: string, field: "is_published" | "is_featured", value: boolean): Promise<ActionResult> {
  try {
    if (!isEntityKey(entity) || !["is_published", "is_featured"].includes(field)) return { ok: false, error: "طلب غير صالح" };
    const def = ENTITIES[entity];
    if ((field === "is_published" && !def.hasPublish) || (field === "is_featured" && !def.hasFeatured)) return { ok: false, error: "طلب غير صالح" };
    const { db } = await assertAdmin("editor");
    const { error } = await db.from(def.table).update({ [field]: !!value }).eq("id", id);
    if (error) return dbError(error);
    refreshSite();
    revalidatePath(`/admin/${entity}`);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function reorderEntity(entity: string, ids: string[]): Promise<ActionResult> {
  try {
    if (!isEntityKey(entity) || !Array.isArray(ids) || ids.length > 500) return { ok: false, error: "طلب غير صالح" };
    const { db } = await assertAdmin("editor");
    const table = ENTITIES[entity].table;
    const results = await Promise.all(ids.map((id, i) => db.from(table).update({ sort_order: (i + 1) * 10 }).eq("id", id)));
    const err = results.find((r) => r.error)?.error;
    if (err) return dbError(err);
    refreshSite();
    revalidatePath(`/admin/${entity}`);
    return { ok: true, message: "تم حفظ الترتيب" };
  } catch (e) {
    return fail(e);
  }
}

// ------------------------------------------------------------------ content
export async function saveSection(key: string, input: Record<string, unknown>, isVisible: boolean): Promise<ActionResult> {
  try {
    const def = SECTION_MAP[key];
    if (!def) return { ok: false, error: "قسم غير معروف" };
    const { db } = await assertAdmin("editor");
    const data = sanitize(def.fields as Field[], input);
    const missing = missingRequired(def.fields, data);
    if (missing.length) return { ok: false, error: `الحقول المطلوبة: ${missing.join("، ")}` };
    const { data: existing } = await db.from("site_content").select("sort_order").eq("key", key).maybeSingle();
    const sort = existing?.sort_order ?? (def.page === "home" ? Math.max(0, HOME_ORDER.indexOf(key)) * 10 : 0);
    const { error } = await db.from("site_content").upsert({ key, page: def.page, data, is_visible: !!isVisible, sort_order: sort });
    if (error) return dbError(error);
    refreshSite();
    return { ok: true, message: "تم حفظ القسم ونشره على الموقع" };
  } catch (e) {
    return fail(e);
  }
}

/** Homepage section order + visibility. Sections never saved before are created with their defaults. */
export async function saveHomeLayout(items: { key: string; visible: boolean }[]): Promise<ActionResult> {
  try {
    const { db } = await assertAdmin("editor");
    const valid = items.filter((i) => HOME_ORDER.includes(i.key));
    const { data: existing } = await db.from("site_content").select("key,data").in("key", valid.map((v) => v.key));
    const have = new Map((existing ?? []).map((r) => [r.key, r.data]));
    const rows = valid.map((it, i) => ({
      key: it.key,
      page: "home",
      data: have.get(it.key) ?? SECTION_MAP[it.key].defaults,
      is_visible: !!it.visible,
      sort_order: (i + 1) * 10,
    }));
    const { error } = await db.from("site_content").upsert(rows);
    if (error) return dbError(error);
    refreshSite();
    return { ok: true, message: "تم حفظ ترتيب أقسام الصفحة الرئيسية" };
  } catch (e) {
    return fail(e);
  }
}

export async function resetSection(key: string): Promise<ActionResult> {
  try {
    if (!SECTION_MAP[key]) return { ok: false, error: "قسم غير معروف" };
    const { db } = await assertAdmin("admin");
    const { error } = await db.from("site_content").delete().eq("key", key);
    if (error) return dbError(error);
    refreshSite();
    return { ok: true, message: "تمت استعادة المحتوى الافتراضي" };
  } catch (e) {
    return fail(e);
  }
}

// ------------------------------------------------------------------ contact
const CONTACT_FIELDS: Field[] = [
  { name: "phones", type: "text-list", label: "" },
  { name: "whatsapp", type: "tel", label: "" },
  { name: "email", type: "email", label: "" },
  { name: "address", type: "i18n-textarea", label: "" },
  { name: "maintenance_address", type: "i18n-textarea", label: "" },
  { name: "map_url", type: "url", label: "" },
  { name: "map_embed_url", type: "url", label: "" },
  { name: "maintenance_map_url", type: "url", label: "" },
  { name: "working_hours", type: "i18n-textarea", label: "" },
  { name: "facebook_url", type: "url", label: "" },
  { name: "instagram_url", type: "url", label: "" },
  { name: "linkedin_url", type: "url", label: "" },
  { name: "youtube_url", type: "url", label: "" },
  { name: "tiktok_url", type: "url", label: "" },
  { name: "notify_email", type: "text", label: "" },
];

export async function saveContact(input: Record<string, unknown>): Promise<ActionResult> {
  try {
    const { db } = await assertAdmin("admin");
    const data = sanitize(CONTACT_FIELDS, input);
    if (data.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(data.email))) return { ok: false, error: "البريد الإلكتروني غير صالح" };
    const { error } = await db.from("contact_info").update(data).eq("id", 1);
    if (error) return dbError(error);
    refreshSite();
    return { ok: true, message: "تم تحديث بيانات التواصل على الموقع" };
  } catch (e) {
    return fail(e);
  }
}

// -------------------------------------------------------------------- leads
export async function updateLeadStatus(id: string, status: LeadStatus): Promise<ActionResult> {
  try {
    if (!LEAD_STATUSES.includes(status)) return { ok: false, error: "حالة غير صالحة" };
    const { db } = await assertAdmin("editor");
    const { error } = await db.from("leads").update({ status, is_read: true }).eq("id", id);
    if (error) return dbError(error);
    revalidatePath("/admin/leads");
    revalidatePath(`/admin/leads/${id}`);
    return { ok: true, message: "تم تحديث الحالة" };
  } catch (e) {
    return fail(e);
  }
}

export async function markLeadRead(id: string, read = true): Promise<ActionResult> {
  try {
    const { db } = await assertAdmin("editor");
    const { error } = await db.from("leads").update({ is_read: read }).eq("id", id);
    if (error) return dbError(error);
    revalidatePath("/admin/leads");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function addLeadNote(leadId: string, body: string): Promise<ActionResult> {
  try {
    const text = String(body ?? "").trim().slice(0, 4000);
    if (!text) return { ok: false, error: "اكتب الملاحظة أولًا" };
    const { db } = await assertAdmin("editor");
    const { error } = await db.from("lead_notes").insert({ lead_id: leadId, body: text });
    if (error) return dbError(error);
    revalidatePath(`/admin/leads/${leadId}`);
    return { ok: true, message: "تمت إضافة الملاحظة" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteLeadNote(noteId: string, leadId: string): Promise<ActionResult> {
  try {
    const { db } = await assertAdmin("editor");
    const { error } = await db.from("lead_notes").delete().eq("id", noteId);
    if (error) return dbError(error);
    revalidatePath(`/admin/leads/${leadId}`);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteLead(id: string): Promise<ActionResult> {
  try {
    const { db } = await assertAdmin("admin");
    const { data: lead } = await db.from("leads").select("attachments").eq("id", id).maybeSingle();
    const paths = ((lead?.attachments as { path: string }[]) ?? []).map((a) => a.path).filter(Boolean);
    if (paths.length) await db.storage.from("lead-attachments").remove(paths);
    const { error } = await db.from("leads").delete().eq("id", id);
    if (error) return dbError(error);
    revalidatePath("/admin/leads");
    return { ok: true, message: "تم حذف الطلب" };
  } catch (e) {
    return fail(e);
  }
}

// -------------------------------------------------------------------- media
const FOLDER_RE = /^[a-z0-9-]{1,40}$/;

export async function registerMedia(m: { path: string; url: string; file_name: string; mime_type: string; size_bytes: number; width?: number; height?: number; folder: string }): Promise<ActionResult & { media?: Record<string, unknown> }> {
  try {
    const { db, user } = await assertAdmin("editor");
    if (!m.path || m.path.includes("..") || !FOLDER_RE.test(m.folder)) return { ok: false, error: "مسار غير صالح" };
    const { data: pub } = db.storage.from("media").getPublicUrl(m.path);
    const row = {
      path: m.path, url: pub.publicUrl, file_name: String(m.file_name).slice(0, 200), mime_type: m.mime_type, size_bytes: m.size_bytes,
      width: m.width ?? null, height: m.height ?? null, folder: m.folder, uploaded_by: user.id,
    };
    const { data, error } = await db.from("media").insert(row).select("*").single();
    if (error) {
      await db.storage.from("media").remove([m.path]);
      return dbError(error);
    }
    revalidatePath("/admin/media");
    return { ok: true, id: data.id, media: data };
  } catch (e) {
    return fail(e);
  }
}

export async function updateMedia(id: string, patch: { alt_ar?: string; alt_en?: string; folder?: string; replaced?: { size_bytes: number; width?: number; height?: number; mime_type: string } }): Promise<ActionResult> {
  try {
    const { db } = await assertAdmin("editor");
    const update: Record<string, unknown> = {};
    if (patch.alt_ar !== undefined) update.alt_ar = String(patch.alt_ar).slice(0, 300) || null;
    if (patch.alt_en !== undefined) update.alt_en = String(patch.alt_en).slice(0, 300) || null;
    if (patch.folder !== undefined) {
      if (!FOLDER_RE.test(patch.folder)) return { ok: false, error: "اسم المجلد: حروف إنجليزية صغيرة وأرقام وشرطات فقط" };
      update.folder = patch.folder;
    }
    if (patch.replaced) {
      const { data: cur } = await db.from("media").select("version").eq("id", id).single();
      Object.assign(update, { size_bytes: patch.replaced.size_bytes, width: patch.replaced.width ?? null, height: patch.replaced.height ?? null, mime_type: patch.replaced.mime_type, version: (cur?.version ?? 1) + 1 });
    }
    const { error } = await db.from("media").update(update).eq("id", id);
    if (error) return dbError(error);
    if (patch.replaced) refreshSite();
    revalidatePath("/admin/media");
    return { ok: true, message: "تم التحديث" };
  } catch (e) {
    return fail(e);
  }
}

export async function mediaUsage(url: string): Promise<boolean> {
  const { db } = await assertAdmin("editor");
  const { data } = await db.rpc("media_in_use", { p_url: url });
  return !!data;
}

export async function deleteMedia(id: string, force = false): Promise<ActionResult & { inUse?: boolean }> {
  try {
    const { db } = await assertAdmin("admin");
    const { data: m } = await db.from("media").select("path,url").eq("id", id).single();
    if (!m) return { ok: false, error: "الملف غير موجود" };
    if (!force) {
      const { data: used } = await db.rpc("media_in_use", { p_url: m.url });
      if (used) return { ok: false, inUse: true, error: "هذه الصورة مستخدمة في الموقع. هل تريد حذفها على أي حال؟" };
    }
    const { error: sErr } = await db.storage.from("media").remove([m.path]);
    if (sErr) return dbError(sErr as never);
    const { error } = await db.from("media").delete().eq("id", id);
    if (error) return dbError(error);
    revalidatePath("/admin/media");
    return { ok: true, message: "تم حذف الملف" };
  } catch (e) {
    return fail(e);
  }
}

// -------------------------------------------------------------------- admins
export async function createAdminUser(input: { email: string; password: string; full_name: string; role: string }): Promise<ActionResult> {
  try {
    await assertAdmin("owner");
    const email = String(input.email ?? "").trim().toLowerCase();
    const role = ["owner", "admin", "editor"].includes(input.role) ? input.role : "editor";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: "البريد الإلكتروني غير صالح" };
    if (String(input.password ?? "").length < 10) return { ok: false, error: "كلمة المرور يجب ألا تقل عن 10 أحرف" };
    const svc = getServiceClient();
    const { data, error } = await svc.auth.admin.createUser({ email, password: input.password, email_confirm: true, user_metadata: { full_name: input.full_name } });
    if (error || !data.user) return { ok: false, error: error?.message ?? "تعذر إنشاء المستخدم" };
    const { error: e2 } = await svc.from("admin_users").insert({ id: data.user.id, email, full_name: String(input.full_name ?? "").slice(0, 120) || null, role });
    if (e2) {
      await svc.auth.admin.deleteUser(data.user.id);
      return dbError(e2);
    }
    revalidatePath("/admin/users");
    return { ok: true, message: "تمت إضافة المسؤول" };
  } catch (e) {
    return fail(e);
  }
}

export async function updateAdminUser(id: string, patch: { role?: string; is_active?: boolean; full_name?: string }): Promise<ActionResult> {
  try {
    const { db, user } = await assertAdmin("owner");
    if (id === user.id && (patch.role !== undefined || patch.is_active === false)) return { ok: false, error: "لا يمكنك تغيير صلاحياتك أو تعطيل حسابك بنفسك" };
    const update: Record<string, unknown> = {};
    if (patch.role !== undefined) {
      if (!["owner", "admin", "editor"].includes(patch.role)) return { ok: false, error: "دور غير صالح" };
      update.role = patch.role;
    }
    if (patch.is_active !== undefined) update.is_active = !!patch.is_active;
    if (patch.full_name !== undefined) update.full_name = String(patch.full_name).slice(0, 120);
    const { error } = await db.from("admin_users").update(update).eq("id", id);
    if (error) return dbError(error);
    revalidatePath("/admin/users");
    return { ok: true, message: "تم التحديث" };
  } catch (e) {
    return fail(e);
  }
}

export async function changeOwnPassword(password: string): Promise<ActionResult> {
  try {
    const { db } = await assertAdmin("editor");
    if (String(password ?? "").length < 10) return { ok: false, error: "كلمة المرور يجب ألا تقل عن 10 أحرف" };
    const { error } = await db.auth.updateUser({ password });
    if (error) return { ok: false, error: error.message };
    return { ok: true, message: "تم تغيير كلمة المرور" };
  } catch (e) {
    return fail(e);
  }
}

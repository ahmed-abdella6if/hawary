"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowRight, ExternalLink, Save, Trash2 } from "lucide-react";
import { ENTITIES, type EntityKey } from "@/lib/entities";
import { deleteEntity, saveEntity } from "@/app/(admin)/admin/actions";
import { FieldInput, type Relations } from "./FieldInput";
import { Btn, ConfirmDialog, useToast } from "./ui";

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 80);

export function EntityEditor({ entity, initial, relations, canDelete }: { entity: EntityKey; initial: Record<string, unknown> | null; relations: Relations; canDelete: boolean }) {
  const def = ENTITIES[entity];
  const isNew = !initial?.id;
  const [values, setValues] = useState<Record<string, unknown>>(
    initial ?? { is_published: entity === "product_categories" || entity === "brands" || entity === "services", sort_order: 0, images: [], specs: [], models: [] },
  );
  const [dirty, setDirty] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [saving, startSave] = useTransition();
  const [deleting, startDelete] = useTransition();
  const toast = useToast();
  const router = useRouter();

  const set = (k: string, v: unknown) => {
    setDirty(true);
    setValues((prev) => {
      const next = { ...prev, [k]: v };
      // auto-fill slug from the English name while creating
      if (isNew && (k === "name_en" || k === "title_en" || (k === "name" && entity === "brands")) && !prev.__slugTouched) next.slug = slugify(String(v));
      if (k === "slug") next.__slugTouched = true;
      return next;
    });
  };

  const save = () =>
    startSave(async () => {
      const r = await saveEntity(entity, isNew ? null : String(initial!.id), values);
      if (!r.ok) return toast("error", r.error);
      toast("ok", r.message ?? "تم الحفظ");
      setDirty(false);
      if (isNew && r.id) router.replace(`/admin/${entity}/${r.id}`);
      else router.refresh();
    });

  const publicHref = def.publicPath && values.slug ? `/ar${def.publicPath.replace("{slug}", String(values.slug))}` : null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="sticky top-16 z-20 -mx-4 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper/95 px-4 py-4 backdrop-blur md:-mx-8 md:px-8">
        <div className="flex items-center gap-3">
          <Link href={`/admin/${entity}`} className="flex h-10 w-10 items-center justify-center border border-line bg-white hover:border-navy-900" aria-label="رجوع">
            <ArrowRight className="h-4 w-4" />
          </Link>
          <div>
            <p className="text-xs text-muted">{def.label}</p>
            <h1 className="text-xl font-bold">{isNew ? `إضافة ${def.singular}` : String(values[def.titleField] ?? "")}</h1>
          </div>
          {dirty && <span className="text-xs text-warning">تغييرات غير محفوظة</span>}
        </div>
        <div className="flex gap-2">
          {!isNew && publicHref && values.is_published !== false && (
            <a href={publicHref} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 border border-line bg-white px-4 text-sm font-semibold hover:border-navy-900">
              عرض <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {!isNew && canDelete && (
            <Btn type="button" variant="danger" onClick={() => setConfirm(true)}>
              <Trash2 className="h-4 w-4" /> حذف
            </Btn>
          )}
          <Btn type="submit" loading={saving}>
            <Save className="h-4 w-4" /> حفظ
          </Btn>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="grid content-start gap-6 border border-line bg-white p-6 xl:col-span-2">
          {def.fields.filter((f) => !["boolean", "number"].includes(f.type) || f.name === "year").map((f) => (
            <FieldInput key={f.name} f={f} values={values} set={set} relations={relations} />
          ))}
        </div>
        <aside className="grid content-start gap-4">
          <div className="grid gap-4 border border-line bg-white p-5">
            <h2 className="font-bold">النشر والعرض</h2>
            {def.fields.filter((f) => f.type === "boolean" || (f.type === "number" && f.name !== "year")).map((f) => (
              <FieldInput key={f.name} f={f} values={values} set={set} relations={relations} />
            ))}
          </div>
          {entity === "projects" && (
            <p className="border border-warning/30 bg-warning/10 p-4 text-xs leading-relaxed">
              لا تنشر اسم العميل إلا بعد الحصول على إذنه. استخدم صور المشروع الحقيقية فقط.
            </p>
          )}
          {entity === "brands" && (
            <p className="border border-warning/30 bg-warning/10 p-4 text-xs leading-relaxed">استخدم الشعار الرسمي للعلامة كما هو دون تعديل.</p>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirm}
        danger
        title={`حذف ${def.singular}؟`}
        body="سيتم حذف العنصر نهائيًا من قاعدة البيانات والموقع. لا يمكن التراجع."
        confirmLabel="حذف نهائي"
        loading={deleting}
        onCancel={() => setConfirm(false)}
        onConfirm={() =>
          startDelete(async () => {
            const r = await deleteEntity(entity, String(initial!.id));
            if (!r.ok) {
              toast("error", r.error);
              setConfirm(false);
              return;
            }
            toast("ok", "تم الحذف");
            router.replace(`/admin/${entity}`);
            router.refresh();
          })
        }
      />
    </form>
  );
}

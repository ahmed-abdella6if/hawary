"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ChevronDown, RotateCcw, Save } from "lucide-react";
import type { Field } from "@/lib/fields";
import { resetSection, saveSection } from "@/app/(admin)/admin/actions";
import { FieldInput } from "./FieldInput";
import { Btn, ConfirmDialog, Switch, useToast } from "./ui";
import { cn } from "@/components/ui/primitives";

export function SectionEditor({ sectionKey, label, fields, initial, visible: initialVisible, saved, defaultOpen, canReset }: {
  sectionKey: string; label: string; fields: Field[]; initial: Record<string, unknown>; visible: boolean; saved: boolean; defaultOpen?: boolean; canReset: boolean;
}) {
  const [open, setOpen] = useState(!!defaultOpen);
  const [values, setValues] = useState(initial);
  const [visible, setVisible] = useState(initialVisible);
  const [dirty, setDirty] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();

  return (
    <section className="border border-line bg-white">
      <header className="flex items-center gap-3 px-5 py-4">
        <button type="button" onClick={() => setOpen((o) => !o)} className="flex flex-1 items-center gap-3 text-start" aria-expanded={open}>
          <ChevronDown className={cn("h-5 w-5 text-muted transition-transform", open && "rotate-180")} />
          <span className="font-bold">{label}</span>
          {!saved && <span className="bg-navy-50 px-2 py-0.5 text-xs text-muted">المحتوى الافتراضي</span>}
          {dirty && <span className="text-xs text-warning">غير محفوظ</span>}
        </button>
        <label className="flex items-center gap-2 text-xs text-muted">
          ظاهر <Switch checked={visible} onChange={(v) => { setVisible(v); setDirty(true); }} label={`إظهار ${label}`} />
        </label>
      </header>
      {open && (
        <form
          className="grid gap-5 border-t border-line p-5"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const r = await saveSection(sectionKey, values, visible);
              if (r.ok) {
                setDirty(false);
                toast("ok", r.message ?? "تم الحفظ");
                router.refresh();
              } else toast("error", r.error);
            });
          }}
        >
          {fields.map((f) => (
            <FieldInput key={f.name} f={f} values={values} idPrefix={`${sectionKey}-`} set={(k, v) => { setValues((p) => ({ ...p, [k]: v })); setDirty(true); }} />
          ))}
          <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-5">
            {canReset && saved ? (
              <Btn type="button" variant="ghost" size="sm" onClick={() => setConfirm(true)}>
                <RotateCcw className="h-4 w-4" /> استعادة المحتوى الافتراضي
              </Btn>
            ) : <span />}
            <Btn type="submit" loading={pending}>
              <Save className="h-4 w-4" /> حفظ ونشر
            </Btn>
          </div>
        </form>
      )}
      <ConfirmDialog
        open={confirm}
        title="استعادة المحتوى الافتراضي؟"
        body="سيتم حذف التعديلات المحفوظة لهذا القسم والعودة إلى النص الأصلي."
        confirmLabel="استعادة"
        loading={pending}
        onCancel={() => setConfirm(false)}
        onConfirm={() =>
          start(async () => {
            const r = await resetSection(sectionKey);
            setConfirm(false);
            if (r.ok) {
              toast("ok", r.message ?? "تم");
              window.location.reload();
            } else toast("error", r.error);
          })
        }
      />
    </section>
  );
}

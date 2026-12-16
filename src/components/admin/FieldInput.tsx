"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2, X, ChevronDown } from "lucide-react";
import type { Field, RelationSource } from "@/lib/fields";
import { MediaPicker } from "./MediaPicker";
import { Switch, inputCls } from "./ui";
import { cn } from "@/components/ui/primitives";

export type Relations = Partial<Record<RelationSource, { id: string; label: string }[]>>;
type Values = Record<string, unknown>;

const move = <T,>(arr: T[], i: number, d: number) => {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const c = [...arr];
  [c[i], c[j]] = [c[j], c[i]];
  return c;
};

function Label({ f, htmlFor }: { f: Field; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="text-sm font-semibold text-navy-900">
      {f.label} {f.required && <span className="text-danger">*</span>}
    </label>
  );
}

function Help({ text }: { text?: string }) {
  return text ? <p className="text-xs text-muted">{text}</p> : null;
}

function ImageThumb({ url, onRemove, onMove, first, last }: { url: string; onRemove: () => void; onMove?: (d: number) => void; first?: boolean; last?: boolean }) {
  return (
    <div className="group relative aspect-square overflow-hidden border border-line bg-paper">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="" className="h-full w-full object-cover" />
      <div className="absolute inset-x-0 bottom-0 flex justify-between bg-navy-950/70 p-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
        <div className="flex">
          {onMove && !first && <button type="button" onClick={() => onMove(-1)} className="p-1 text-white" aria-label="تحريك للأمام"><ArrowUp className="h-4 w-4 -rotate-90" /></button>}
          {onMove && !last && <button type="button" onClick={() => onMove(1)} className="p-1 text-white" aria-label="تحريك للخلف"><ArrowDown className="h-4 w-4 -rotate-90" /></button>}
        </div>
        <button type="button" onClick={onRemove} className="p-1 text-white hover:text-red-300" aria-label="إزالة">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function FieldInput({ f, values, set, relations, idPrefix = "" }: { f: Field; values: Values; set: (k: string, v: unknown) => void; relations?: Relations; idPrefix?: string }) {
  const id = `${idPrefix}${f.name}`;
  const [picker, setPicker] = useState(false);

  switch (f.type) {
    case "text":
    case "url":
    case "slug":
    case "email":
    case "tel":
    case "number":
      return (
        <div className="grid gap-1.5">
          <Label f={f} htmlFor={id} />
          <input
            id={id}
            type={f.type === "number" ? "number" : f.type === "email" ? "email" : f.type === "tel" ? "tel" : "text"}
            dir={["url", "slug", "email", "tel"].includes(f.type) ? "ltr" : undefined}
            value={(values[f.name] as string | number | null) ?? ""}
            onChange={(e) => set(f.name, e.target.value)}
            className={cn(inputCls, ["url", "slug", "email", "tel"].includes(f.type) && "text-left")}
            {...(f.type === "number" ? { min: f.min, max: f.max } : {})}
          />
          <Help text={f.help} />
        </div>
      );

    case "i18n":
    case "i18n-textarea": {
      const multi = f.type === "i18n-textarea";
      return (
        <fieldset className="grid gap-1.5">
          <legend className="mb-1.5 text-sm font-semibold text-navy-900">
            {f.label} {f.required && <span className="text-danger">*</span>}
          </legend>
          <div className="grid gap-3 md:grid-cols-2">
            {(["ar", "en"] as const).map((l) => {
              const key = `${f.name}_${l}`;
              const common = {
                id: `${id}_${l}`,
                dir: l === "ar" ? "rtl" : "ltr",
                lang: l,
                value: (values[key] as string) ?? "",
                placeholder: l === "ar" ? "عربي" : "English",
                onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, e.target.value),
              } as const;
              return (
                <div key={l} className="relative">
                  <span className="pointer-events-none absolute top-1.5 end-2 text-[10px] font-bold text-navy-300 uppercase">{l}</span>
                  {multi ? (
                    <textarea {...common} rows={f.rows ?? 4} className={cn(inputCls, "h-auto py-2.5 leading-relaxed")} />
                  ) : (
                    <input {...common} className={inputCls} />
                  )}
                </div>
              );
            })}
          </div>
          <Help text={f.help} />
        </fieldset>
      );
    }

    case "boolean":
      return (
        <div className="flex items-center justify-between gap-4 border border-line bg-paper px-4 py-3">
          <span className="text-sm font-semibold">{f.label}</span>
          <Switch checked={!!values[f.name]} onChange={(v) => set(f.name, v)} label={f.label} />
        </div>
      );

    case "select": {
      const opts = relations?.[f.source] ?? [];
      return (
        <div className="grid gap-1.5">
          <Label f={f} htmlFor={id} />
          <select id={id} value={(values[f.name] as string) ?? ""} onChange={(e) => set(f.name, e.target.value || null)} className={inputCls}>
            <option value="">— بدون —</option>
            {opts.map((o) => (
              <option key={o.id} value={o.id}>{o.label}</option>
            ))}
          </select>
          <Help text={f.help} />
        </div>
      );
    }

    case "multi-select": {
      const opts = relations?.[f.source] ?? [];
      const picked = (values[f.name] as string[] | undefined) ?? [];
      return (
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-semibold">{f.label}</legend>
          <div className="flex flex-wrap gap-2">
            {opts.map((o) => {
              const on = picked.includes(o.id);
              return (
                <label key={o.id} className={cn("flex cursor-pointer items-center gap-2 border px-4 py-2.5 text-sm font-semibold transition-colors", on ? "border-navy-900 bg-navy-50 text-navy-900" : "border-line bg-white text-muted hover:border-navy-900")}>
                  <input
                    type="checkbox"
                    checked={on}
                    // ids of deleted categories are dropped on the next change
                    onChange={() => set(f.name, opts.filter((x) => (x.id === o.id ? !on : picked.includes(x.id))).map((x) => x.id))}
                    className="h-4 w-4 accent-navy-900"
                  />
                  {o.label}
                </label>
              );
            })}
            {opts.length === 0 && <p className="text-sm text-muted">لا توجد فئات بعد. أضفها من صفحة «الفئات».</p>}
          </div>
          <Help text={f.help} />
        </fieldset>
      );
    }

    case "image": {
      const url = (values[f.name] as string) || "";
      return (
        <div className="grid gap-1.5">
          <Label f={f} />
          <div className="flex items-start gap-4">
            <div className="w-40">
              {url ? (
                <ImageThumb url={url} onRemove={() => set(f.name, null)} />
              ) : (
                <button type="button" onClick={() => setPicker(true)} className="flex aspect-square w-full flex-col items-center justify-center gap-2 border border-dashed border-navy-200 bg-paper text-sm text-muted hover:border-navy-900 hover:text-navy-900">
                  <ImagePlus className="h-6 w-6" /> اختيار صورة
                </button>
              )}
            </div>
            {url && (
              <button type="button" onClick={() => setPicker(true)} className="h-9 border border-line px-3 text-sm hover:border-navy-900">تغيير</button>
            )}
          </div>
          <Help text={f.help} />
          <MediaPicker open={picker} onClose={() => setPicker(false)} folder={f.folder} onPick={(u) => set(f.name, u[0])} />
        </div>
      );
    }

    case "images": {
      const list = (Array.isArray(values[f.name]) ? values[f.name] : []) as string[];
      return (
        <div className="grid gap-1.5">
          <Label f={f} />
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-6">
            {list.map((u, i) => (
              <div key={u + i} className="relative">
                <ImageThumb url={u} first={i === 0} last={i === list.length - 1} onMove={(d) => set(f.name, move(list, i, d))} onRemove={() => set(f.name, list.filter((_, j) => j !== i))} />
                {i === 0 && <span className="absolute top-1 start-1 bg-navy-900 px-1.5 text-[10px] text-white">الرئيسية</span>}
              </div>
            ))}
            {list.length < (f.max ?? 24) && (
              <button type="button" onClick={() => setPicker(true)} className="flex aspect-square flex-col items-center justify-center gap-1 border border-dashed border-navy-200 bg-paper text-xs text-muted hover:border-navy-900 hover:text-navy-900">
                <ImagePlus className="h-5 w-5" /> إضافة
              </button>
            )}
          </div>
          <Help text={f.help} />
          <MediaPicker open={picker} multiple onClose={() => setPicker(false)} folder={f.folder} onPick={(u) => set(f.name, [...list, ...u.filter((x) => !list.includes(x))].slice(0, f.max ?? 24))} />
        </div>
      );
    }

    case "text-list": {
      const list = (Array.isArray(values[f.name]) ? values[f.name] : []) as string[];
      return (
        <div className="grid gap-1.5">
          <Label f={f} />
          {list.map((v, i) => (
            <div key={i} className="flex gap-2">
              <input dir="ltr" value={v} placeholder={f.placeholder} onChange={(e) => set(f.name, list.map((x, j) => (j === i ? e.target.value : x)))} className={cn(inputCls, "text-left")} aria-label={`${f.label} ${i + 1}`} />
              <button type="button" onClick={() => set(f.name, list.filter((_, j) => j !== i))} className="flex h-11 w-11 shrink-0 items-center justify-center border border-line text-muted hover:text-danger" aria-label="حذف">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button type="button" onClick={() => set(f.name, [...list, ""])} className="flex h-10 w-fit items-center gap-2 px-1 text-sm font-semibold text-navy-900 hover:underline">
            <Plus className="h-4 w-4" /> إضافة
          </button>
          <Help text={f.help} />
        </div>
      );
    }

    case "specs":
    case "models": {
      const list = (Array.isArray(values[f.name]) ? values[f.name] : []) as Record<string, string>[];
      const cols = f.type === "specs"
        ? [["label_ar", "البند (عربي)", "rtl"], ["label_en", "Label (EN)", "ltr"], ["value", "القيمة", "auto"]]
        : [["name", "اسم الموديل", "ltr"], ["details", "التفاصيل", "auto"]];
      const blank = Object.fromEntries(cols.map(([k]) => [k, ""]));
      return (
        <div className="grid gap-2">
          <Label f={f} />
          {list.length > 0 && (
            <div className="hidden gap-2 text-xs text-muted md:grid" style={{ gridTemplateColumns: `repeat(${cols.length}, 1fr) 88px` }}>
              {cols.map(([, l]) => <span key={l}>{l}</span>)}
            </div>
          )}
          {list.map((row, i) => (
            <div key={i} className="grid gap-2 border border-line p-2 md:border-0 md:p-0" style={{ gridTemplateColumns: undefined }}>
              <div className="grid gap-2 md:grid-cols-[repeat(var(--n),1fr)_88px]" style={{ ["--n" as string]: cols.length }}>
                {cols.map(([k, l, dir]) => (
                  <input key={k} dir={dir as "rtl" | "ltr" | "auto"} value={row[k] ?? ""} placeholder={l} aria-label={l} onChange={(e) => set(f.name, list.map((r, j) => (j === i ? { ...r, [k]: e.target.value } : r)))} className={inputCls} />
                ))}
                <div className="flex">
                  <button type="button" onClick={() => set(f.name, move(list, i, -1))} className="flex h-11 w-7 items-center justify-center text-muted hover:text-navy-900" aria-label="أعلى"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" onClick={() => set(f.name, move(list, i, 1))} className="flex h-11 w-7 items-center justify-center text-muted hover:text-navy-900" aria-label="أسفل"><ArrowDown className="h-4 w-4" /></button>
                  <button type="button" onClick={() => set(f.name, list.filter((_, j) => j !== i))} className="flex h-11 w-8 items-center justify-center text-muted hover:text-danger" aria-label="حذف"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          ))}
          <button type="button" onClick={() => set(f.name, [...list, blank])} className="flex h-10 w-fit items-center gap-2 border border-dashed border-navy-200 px-4 text-sm font-semibold hover:border-navy-900">
            <Plus className="h-4 w-4" /> {f.type === "specs" ? "إضافة مواصفة" : "إضافة موديل"}
          </button>
        </div>
      );
    }

    case "repeater":
      return <Repeater f={f} values={values} set={set} relations={relations} idPrefix={idPrefix} />;
  }
}

function Repeater({ f, values, set, relations, idPrefix }: { f: Extract<Field, { type: "repeater" }>; values: Values; set: (k: string, v: unknown) => void; relations?: Relations; idPrefix: string }) {
  const list = (Array.isArray(values[f.name]) ? values[f.name] : []) as Values[];
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const titleOf = (it: Values, i: number) => (it.title_ar as string) || (it.caption_ar as string) || (it.title_en as string) || `${f.itemLabel} ${i + 1}`;
  return (
    <div className="grid gap-2">
      <Label f={f} />
      <ol className="grid gap-2">
        {list.map((item, i) => (
          <li key={i} className="border border-line bg-white">
            <div className="flex items-center gap-2 px-3 py-2">
              <button type="button" onClick={() => setOpenIdx(openIdx === i ? null : i)} className="flex flex-1 items-center gap-3 text-start text-sm" aria-expanded={openIdx === i}>
                <span className="font-display-latin w-6 text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 truncate font-semibold">{titleOf(item, i)}</span>
                <ChevronDown className={cn("h-4 w-4 text-muted transition-transform", openIdx === i && "rotate-180")} />
              </button>
              <button type="button" onClick={() => set(f.name, move(list, i, -1))} className="p-1.5 text-muted hover:text-navy-900" aria-label="أعلى"><ArrowUp className="h-4 w-4" /></button>
              <button type="button" onClick={() => set(f.name, move(list, i, 1))} className="p-1.5 text-muted hover:text-navy-900" aria-label="أسفل"><ArrowDown className="h-4 w-4" /></button>
              <button type="button" onClick={() => set(f.name, list.filter((_, j) => j !== i))} className="p-1.5 text-muted hover:text-danger" aria-label="حذف"><Trash2 className="h-4 w-4" /></button>
            </div>
            {openIdx === i && (
              <div className="grid gap-4 border-t border-line bg-paper/60 p-4">
                {f.fields.map((sub) => (
                  <FieldInput
                    key={sub.name}
                    f={sub}
                    values={item}
                    relations={relations}
                    idPrefix={`${idPrefix}${f.name}-${i}-`}
                    set={(k, v) => set(f.name, list.map((it, j) => (j === i ? { ...it, [k]: v } : it)))}
                  />
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
      {list.length < (f.max ?? 40) && (
        <button
          type="button"
          onClick={() => {
            set(f.name, [...list, {}]);
            setOpenIdx(list.length);
          }}
          className="flex h-10 w-fit items-center gap-2 border border-dashed border-navy-200 px-4 text-sm font-semibold hover:border-navy-900"
        >
          <Plus className="h-4 w-4" /> إضافة {f.itemLabel}
        </button>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Search, ImageOff, Pencil } from "lucide-react";
import type { EntityKey } from "@/lib/entities";
import { reorderEntity, toggleEntity } from "@/app/(admin)/admin/actions";
import { Btn, Switch, inputCls, useToast } from "./ui";
import { cn } from "@/components/ui/primitives";

export type ListRow = { id: string; title: string; subtitle: string; image: string | null; is_published?: boolean; is_featured?: boolean; updated_at: string };

export function EntityList({ entity, rows: initial, hasPublish, hasFeatured }: { entity: EntityKey; rows: ListRow[]; hasPublish: boolean; hasFeatured: boolean }) {
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState("");
  const [orderDirty, setOrderDirty] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const shown = useMemo(() => rows.filter((r) => !q || `${r.title} ${r.subtitle}`.toLowerCase().includes(q.toLowerCase())), [rows, q]);

  const toggle = (id: string, field: "is_published" | "is_featured", v: boolean) => {
    setRows((x) => x.map((r) => (r.id === id ? { ...r, [field]: v } : r)));
    start(async () => {
      const res = await toggleEntity(entity, id, field, v);
      if (!res.ok) {
        toast("error", res.error);
        setRows((x) => x.map((r) => (r.id === id ? { ...r, [field]: !v } : r)));
      } else toast("ok", field === "is_published" ? (v ? "تم النشر" : "تم إلغاء النشر") : v ? "تمت الإضافة للمميز" : "تمت الإزالة من المميز");
    });
  };

  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= rows.length) return;
    const c = [...rows];
    [c[i], c[j]] = [c[j], c[i]];
    setRows(c);
    setOrderDirty(true);
  };

  if (!rows.length)
    return (
      <div className="border border-dashed border-navy-200 bg-white p-16 text-center">
        <p className="text-muted">لا توجد عناصر بعد.</p>
        <Link href={`/admin/${entity}/new`} className="mt-4 inline-block font-semibold underline">أضف العنصر الأول</Link>
      </div>
    );

  return (
    <div className="border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3">
        <label className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث..." className={cn(inputCls, "ps-9")} aria-label="بحث" />
        </label>
        {orderDirty && (
          <Btn
            size="sm"
            loading={pending}
            onClick={() =>
              start(async () => {
                const r = await reorderEntity(entity, rows.map((x) => x.id));
                if (r.ok) {
                  setOrderDirty(false);
                  toast("ok", r.message ?? "تم");
                  router.refresh();
                } else toast("error", r.error);
              })
            }
          >
            حفظ الترتيب
          </Btn>
        )}
      </div>
      <ul className="divide-y divide-line">
        {shown.map((r) => {
          const i = rows.indexOf(r);
          return (
            <li key={r.id} className="flex items-center gap-4 p-3 hover:bg-paper/60">
              {!q && (
                <div className="flex flex-col">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="p-0.5 text-muted hover:text-navy-900 disabled:opacity-20" aria-label="أعلى"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="p-0.5 text-muted hover:text-navy-900 disabled:opacity-20" aria-label="أسفل"><ArrowDown className="h-4 w-4" /></button>
                </div>
              )}
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border border-line bg-paper">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {r.image ? <img src={r.image} alt="" className="h-full w-full object-cover" loading="lazy" /> : <ImageOff className="h-5 w-5 text-navy-200" />}
              </div>
              <Link href={`/admin/${entity}/${r.id}`} className="min-w-0 flex-1">
                <p className="truncate font-semibold hover:underline">{r.title || "—"}</p>
                <p className="truncate text-xs text-muted">{r.subtitle}</p>
              </Link>
              {hasFeatured && (
                <label className="hidden items-center gap-2 text-xs text-muted sm:flex">
                  مميز <Switch checked={!!r.is_featured} onChange={(v) => toggle(r.id, "is_featured", v)} label={`مميز: ${r.title}`} />
                </label>
              )}
              {hasPublish && (
                <label className="flex items-center gap-2 text-xs text-muted">
                  <span className="hidden sm:inline">ظاهر</span> <Switch checked={!!r.is_published} onChange={(v) => toggle(r.id, "is_published", v)} label={`ظاهر على الموقع: ${r.title}`} />
                </label>
              )}
              <Link href={`/admin/${entity}/${r.id}`} className="flex h-9 w-9 items-center justify-center border border-line hover:border-navy-900" aria-label={`تعديل ${r.title}`}>
                <Pencil className="h-4 w-4" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

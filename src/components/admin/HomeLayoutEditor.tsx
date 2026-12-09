"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { saveHomeLayout } from "@/app/(admin)/admin/actions";
import { Btn, Switch, useToast } from "./ui";

export function HomeLayoutEditor({ initial }: { initial: { key: string; label: string; visible: boolean }[] }) {
  const [items, setItems] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const c = [...items];
    [c[i], c[j]] = [c[j], c[i]];
    setItems(c);
    setDirty(true);
  };
  return (
    <section className="border border-line bg-white">
      <header className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <h2 className="font-bold">ترتيب أقسام الصفحة الرئيسية</h2>
          <p className="text-xs text-muted">الواجهة الرئيسية (Hero) تظهر دائمًا في الأعلى.</p>
        </div>
        <Btn size="sm" disabled={!dirty} loading={pending} onClick={() => start(async () => {
          const r = await saveHomeLayout(items.map(({ key, visible }) => ({ key, visible })));
          if (r.ok) { setDirty(false); toast("ok", r.message ?? "تم"); } else toast("error", r.error);
        })}>حفظ الترتيب</Btn>
      </header>
      <ol className="divide-y divide-line">
        {items.map((it, i) => (
          <li key={it.key} className="flex items-center gap-3 px-4 py-2.5">
            <GripVertical className="h-4 w-4 text-navy-200" />
            <span className="font-display-latin w-6 text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
            <span className={`flex-1 text-sm font-medium ${it.visible ? "" : "text-muted line-through"}`}>{it.label}</span>
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="p-1 text-muted hover:text-navy-900 disabled:opacity-20" aria-label="أعلى"><ArrowUp className="h-4 w-4" /></button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="p-1 text-muted hover:text-navy-900 disabled:opacity-20" aria-label="أسفل"><ArrowDown className="h-4 w-4" /></button>
            <Switch checked={it.visible} onChange={(v) => { setItems((x) => x.map((y) => (y.key === it.key ? { ...y, visible: v } : y))); setDirty(true); }} label={`إظهار ${it.label}`} />
          </li>
        ))}
      </ol>
    </section>
  );
}

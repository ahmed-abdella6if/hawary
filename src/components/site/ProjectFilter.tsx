"use client";

import { useMemo, useState, type ReactNode } from "react";
import { cn } from "@/components/ui/primitives";

/** Client-side category filter for the projects gallery (instant, no reload). */
export function ProjectFilter({
  categories, items, allLabel,
}: { categories: { id: string; label: string; count: number }[]; items: { id: string; categoryId: string | null; node: ReactNode }[]; allLabel: string }) {
  const [active, setActive] = useState<string | null>(null);
  const shown = useMemo(() => items.filter((i) => !active || i.categoryId === active), [items, active]);
  return (
    <>
      <div role="group" aria-label="filter" className="scroll-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
        {[{ id: null as string | null, label: allLabel, count: items.length }, ...categories].map((c) => (
          <button
            key={c.id ?? "all"}
            type="button"
            aria-pressed={active === c.id}
            onClick={() => setActive(c.id)}
            disabled={c.count === 0}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full border-2 px-5 py-2 text-[0.9rem] font-extrabold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40",
              active === c.id ? "border-navy-900 bg-navy-900 text-white" : "border-navy-100 bg-white text-muted hover:border-sky hover:text-sky-ink",
            )}
          >
            {c.label}
            <span className={cn("font-display-latin text-xs", active === c.id ? "text-leaf" : "text-muted")}>{c.count}</span>
          </button>
        ))}
      </div>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((i) => (
          <div key={i.id} className="animate-rise">{i.node}</div>
        ))}
      </div>
    </>
  );
}

"use client";

import { useState } from "react";
import { FileText, Wrench, MessageSquare } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { LeadForm } from "./LeadForm";
import { cn } from "@/components/ui/primitives";

type Tab = "quote" | "maintenance" | "general";

export function FormTabs({ locale, t, initial = "quote", categories, whatsapp }: { locale: Locale; t: Dictionary["forms"]; initial?: Tab; categories: { value: string; label: string }[]; whatsapp?: string | null }) {
  const [tab, setTab] = useState<Tab>(initial);
  const tabs: { key: Tab; label: string; Icon: typeof FileText }[] = [
    { key: "quote", label: t.tabs.quote, Icon: FileText },
    { key: "maintenance", label: t.tabs.maintenance, Icon: Wrench },
    { key: "general", label: t.tabs.general, Icon: MessageSquare },
  ];
  return (
    <div>
      <div role="tablist" aria-label={t.tabs.quote} className="grid grid-cols-3 border-b border-line">
        {tabs.map(({ key, label, Icon }) => (
          <button
            key={key}
            role="tab"
            id={`tab-${key}`}
            aria-selected={tab === key}
            aria-controls={`panel-${key}`}
            type="button"
            onClick={() => setTab(key)}
            className={cn(
              "relative flex flex-col items-center justify-center gap-2 px-2 py-5 text-center text-sm font-semibold transition-colors sm:flex-row sm:text-base",
              tab === key ? "text-navy-900" : "text-muted hover:text-navy-900",
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {label}
            <span className={cn("absolute inset-x-0 -bottom-px h-[3px] rounded-full bg-sky transition-transform duration-300", tab === key ? "scale-x-100" : "scale-x-0")} />
          </button>
        ))}
      </div>
      {tabs.map(({ key }) => (
        <div key={key} role="tabpanel" id={`panel-${key}`} aria-labelledby={`tab-${key}`} hidden={tab !== key} className="pt-10">
          <LeadForm type={key} locale={locale} t={t} categories={categories} whatsapp={whatsapp} />
        </div>
      ))}
    </div>
  );
}

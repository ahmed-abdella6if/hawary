"use client";

import { useState, useTransition } from "react";
import { updateLeadStatus } from "../../actions";
import { LEAD_STATUSES, STATUS_LABEL, type LeadStatus } from "@/lib/types";
import { STATUS_STYLE, useToast } from "@/components/admin/ui";
import { cn } from "@/components/ui/primitives";

export function LeadStatusSelect({ id, status, large }: { id: string; status: LeadStatus; large?: boolean }) {
  const [value, setValue] = useState(status);
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <select
      aria-label="حالة الطلب"
      value={value}
      disabled={pending}
      onChange={(e) => {
        const next = e.target.value as LeadStatus;
        const prev = value;
        setValue(next);
        start(async () => {
          const r = await updateLeadStatus(id, next);
          if (!r.ok) {
            setValue(prev);
            toast("error", r.error);
          } else toast("ok", r.message ?? "تم");
        });
      }}
      className={cn("cursor-pointer border-0 font-semibold outline-none focus:ring-2 focus:ring-navy-900/20 disabled:opacity-60", large ? "h-11 px-3 text-sm" : "h-8 px-2 text-xs", STATUS_STYLE[value])}
    >
      {LEAD_STATUSES.map((s) => (
        <option key={s} value={s} className="bg-white text-navy-900">{STATUS_LABEL[s]}</option>
      ))}
    </select>
  );
}

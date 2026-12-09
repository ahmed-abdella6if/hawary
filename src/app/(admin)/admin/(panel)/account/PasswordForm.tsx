"use client";

import { useState, useTransition } from "react";
import { changeOwnPassword } from "../../actions";
import { Btn, inputCls, useToast } from "@/components/admin/ui";

export function PasswordForm() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <form
      className="grid max-w-sm gap-4 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        if (a !== b) return toast("error", "كلمتا المرور غير متطابقتين");
        start(async () => {
          const r = await changeOwnPassword(a);
          if (r.ok) {
            setA("");
            setB("");
            toast("ok", r.message ?? "تم");
          } else toast("error", r.error);
        });
      }}
    >
      <label className="grid gap-1">كلمة المرور الجديدة<input type="password" minLength={10} required dir="ltr" autoComplete="new-password" value={a} onChange={(e) => setA(e.target.value)} className={inputCls} /></label>
      <label className="grid gap-1">تأكيد كلمة المرور<input type="password" minLength={10} required dir="ltr" autoComplete="new-password" value={b} onChange={(e) => setB(e.target.value)} className={inputCls} /></label>
      <Btn type="submit" loading={pending}>تحديث</Btn>
    </form>
  );
}

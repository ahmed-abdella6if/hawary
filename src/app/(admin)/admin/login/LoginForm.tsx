"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { getBrowserClient } from "@/lib/supabase/browser";

export function LoginForm({ next }: { next: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const { error } = await getBrowserClient().auth.signInWithPassword({
      email: String(fd.get("email") ?? "").trim(),
      password: String(fd.get("password") ?? ""),
    });
    if (error) {
      setError(error.message.includes("Invalid") ? "البريد الإلكتروني أو كلمة المرور غير صحيحة." : "تعذر تسجيل الدخول. حاول مرة أخرى.");
      setBusy(false);
      return;
    }
    window.location.assign(next);
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 grid gap-5">
      <label className="grid gap-2 text-sm font-medium">
        البريد الإلكتروني
        <input name="email" type="email" required autoComplete="email" dir="ltr" className="h-12 border border-line bg-white px-4 text-right outline-none focus:border-navy-900" />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        كلمة المرور
        <input name="password" type="password" required autoComplete="current-password" dir="ltr" className="h-12 border border-line bg-white px-4 text-right outline-none focus:border-navy-900" />
      </label>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button disabled={busy} className="flex h-12 items-center justify-center gap-2 bg-navy-900 font-semibold text-white hover:bg-navy-800 disabled:opacity-70">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} دخول
      </button>
    </form>
  );
}

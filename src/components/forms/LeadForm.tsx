"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Loader2, Paperclip, X, AlertCircle } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { ATTACHMENT_RULES, PHONE_RE, attachmentAllowed } from "@/lib/leads";
import { leadWhatsAppText } from "@/lib/lead-message";
import { waLink } from "@/lib/phone";
import { getBrowserClient } from "@/lib/supabase/browser";
import { cn } from "@/components/ui/primitives";
import { SocialIcon } from "@/components/site/SocialIcons";

export type LeadFormType = "general" | "quote" | "maintenance" | "product";
type F = Dictionary["forms"];

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function LeadForm({
  type, locale, t, categories = [], product, whatsapp, tone = "light",
}: {
  type: LeadFormType; locale: Locale; t: F; categories?: { value: string; label: string }[];
  product?: { id: string; name: string };
  /** Company number from the dashboard. When set, the chat opens with the request pre-written after it is saved. */
  whatsapp?: string | null; tone?: "light" | "dark";
}) {
  const [clientKey, setClientKey] = useState(() => crypto.randomUUID());
  const [state, setState] = useState<"idle" | "uploading" | "sending" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [ref, setRef] = useState<number | null>(null);
  const [chatUrl, setChatUrl] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const busy = state === "uploading" || state === "sending";

  function validate(fd: FormData) {
    const e: Record<string, string> = {};
    const req = (k: string) => {
      if (!String(fd.get(k) ?? "").trim()) e[k] = t.required;
    };
    req("full_name");
    req("phone");
    if (type === "general" || type === "product") req("message");
    if (type === "maintenance") {
      req("location");
      req("problem_description");
    }
    const phone = String(fd.get("phone") ?? "").trim();
    if (phone && !PHONE_RE.test(phone)) e.phone = t.invalidPhone;
    const email = String(fd.get("email") ?? "").trim();
    if (email && !EMAIL_RE.test(email)) e.email = t.invalidEmail;
    const name = String(fd.get("full_name") ?? "").trim();
    if (name && name.length < 2) e.full_name = t.tooShort;
    for (const k of ["message", "problem_description"]) {
      const v = String(fd.get(k) ?? "").trim();
      if (v && v.length < 5 && !e[k]) e[k] = t.tooShort;
    }
    return e;
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    let err = "";
    for (const f of Array.from(list)) {
      if (next.length >= ATTACHMENT_RULES.maxFiles) { err = t.tooManyFiles; break; }
      const c = attachmentAllowed(f.type, f.size);
      if (c === "type") { err = `${f.name}: ${t.fileType}`; continue; }
      if (c === "size") { err = `${f.name}: ${t.fileSize}`; continue; }
      next.push(f);
    }
    setFiles(next);
    setErrors((p) => ({ ...p, attachments: err }));
  }

  async function uploadFiles() {
    const supabase = getBrowserClient();
    const out: { path: string; name: string; type: string; size: number }[] = [];
    for (const f of files) {
      const res = await fetch("/api/leads/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientKey, name: f.name, type: f.type, size: f.size }),
      });
      if (!res.ok) throw new Error("upload");
      const { path, token } = await res.json();
      const { error } = await supabase.storage.from("lead-attachments").uploadToSignedUrl(path, token, f, { contentType: f.type });
      if (error) throw error;
      out.push({ path, name: f.name.slice(0, 200), type: f.type, size: f.size });
    }
    return out;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return; // guards double submission
    const fd = new FormData(e.currentTarget);
    const v = validate(fd);
    setErrors(v);
    if (Object.keys(v).length) {
      formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(v)[0]}"]`)?.focus();
      return;
    }
    setErrorMsg("");
    try {
      let attachments: Awaited<ReturnType<typeof uploadFiles>> = [];
      if (type === "maintenance" && files.length) {
        setState("uploading");
        attachments = await uploadFiles();
      }
      setState("sending");
      const payload: Record<string, unknown> = { type, clientKey, locale, sourcePage: window.location.pathname, attachments };
      fd.forEach((val, key) => {
        if (typeof val === "string") payload[key] = val;
      });
      if (product) Object.assign(payload, { product_id: product.id.startsWith("fallback") ? null : product.id, product_name: product.name });
      if (type !== "maintenance") delete payload.attachments;
      const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        setErrorMsg(res.status === 429 ? t.errorRate : t.errorGeneric);
        setState("error");
        return;
      }
      const chat = waLink(whatsapp, leadWhatsAppText({ type, t, values: payload, ref: json.ref ?? null, photos: attachments.length }));
      setRef(json.ref ?? null);
      setChatUrl(chat);
      setState("done");
      formRef.current?.reset();
      setFiles([]);
      // Same tab on purpose: popup blockers stop window.open() after an await.
      if (chat) window.location.assign(chat);
    } catch {
      setErrorMsg(t.errorGeneric);
      setState("error");
    }
  }

  function reset() {
    setClientKey(crypto.randomUUID()); // a fresh idempotency key for the next request
    setState("idle");
    setRef(null);
    setChatUrl(null);
    setErrors({});
  }

  const dark = tone === "dark";

  if (state === "done") {
    return (
      <div role="status" aria-live="polite" className={cn("flex flex-col items-start gap-5 rounded-[18px] p-10", dark ? "bg-navy-800 text-white" : "border border-navy-100 bg-navy-50")}>
        <CheckCircle2 className="h-12 w-12 text-leaf-600" aria-hidden="true" />
        <h3 className="text-2xl font-bold">{t.successTitle}</h3>
        <p className={dark ? "text-navy-200" : "text-navy-800"}>{chatUrl ? t.whatsappNext : t.successBody}</p>
        {ref && (
          <p className="font-semibold">
            {t.reference}: <span className="font-display-latin" dir="ltr">#{ref}</span>
          </p>
        )}
        {chatUrl && (
          <a href={chatUrl} className="btn-wa inline-flex h-12 items-center justify-center gap-2 rounded-[10px] px-6 font-extrabold text-white">
            <SocialIcon name="whatsapp" className="h-5 w-5" /> {t.openWhatsapp}
          </a>
        )}
        <button type="button" onClick={reset} className={cn("mt-2 h-12 rounded-[10px] px-6 text-sm font-extrabold", dark ? "bg-leaf text-navy-950" : "bg-navy-900 text-white")}>
          {t.newRequest}
        </button>
      </div>
    );
  }

  const field = (name: string, label: string, el: ReactNode, opts: { required?: boolean; full?: boolean } = {}) => (
    <div className={cn("flex flex-col gap-2", opts.full && "sm:col-span-2")}>
      <label htmlFor={`${type}-${name}`} className={cn("text-sm font-medium", dark ? "text-navy-100" : "text-navy-900")}>
        {label} {opts.required ? <span className="text-danger" aria-hidden="true">*</span> : <span className="text-xs text-muted">({t.optional})</span>}
      </label>
      {el}
      {errors[name] && (
        <p id={`${type}-${name}-err`} className="flex items-center gap-1.5 text-sm text-danger" role="alert">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> {errors[name]}
        </p>
      )}
    </div>
  );

  const inputCls = (name: string) =>
    cn(
      "h-12 w-full rounded-[9px] border-2 bg-white px-4 text-[0.92rem] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-navy-300",
      "focus:border-sky focus:ring-4 focus:ring-sky/10",
      errors[name] ? "border-danger" : "border-navy-100",
    );
  const input = (name: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input id={`${type}-${name}`} name={name} className={inputCls(name)} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${type}-${name}-err` : undefined} {...props} />
  );
  const textarea = (name: string, rows = 5) => (
    <textarea id={`${type}-${name}`} name={name} rows={rows} maxLength={5000} className={cn(inputCls(name), "h-auto py-3 leading-relaxed")} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${type}-${name}-err` : undefined} />
  );

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2" aria-busy={busy}>
      {/* honeypot */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {product && (
        <div className={cn("sm:col-span-2 rounded-e-[10px] border-s-4 border-gold px-4 py-3", dark ? "bg-navy-800" : "bg-paper")}>
          <p className="text-xs text-muted">{t.inquiryAbout}</p>
          <p className="font-semibold">{product.name}</p>
        </div>
      )}

      {field("full_name", t.fullName, input("full_name", { autoComplete: "name", maxLength: 120 }), { required: true })}
      {type === "quote" && field("company_name", t.companyName, input("company_name", { autoComplete: "organization", maxLength: 160 }))}
      {field("phone", t.phone, input("phone", { type: "tel", autoComplete: "tel", inputMode: "tel", dir: "ltr", maxLength: 20, className: cn(inputCls("phone"), "rtl:text-right") }), { required: true })}
      {type !== "maintenance" && field("email", t.email, input("email", { type: "email", autoComplete: "email", dir: "ltr", maxLength: 160, className: cn(inputCls("email"), "rtl:text-right") }))}

      {type === "general" && field("subject", t.subject, input("subject", { maxLength: 200 }), { full: true })}

      {type === "quote" && (
        <>
          {field(
            "product_category",
            t.productCategory,
            <select id={`${type}-product_category`} name="product_category" className={inputCls("product_category")} defaultValue="">
              <option value="">{t.select}</option>
              {categories.map((c) => (
                <option key={c.value} value={c.label}>{c.label}</option>
              ))}
            </select>,
          )}
          {field("product_model", t.productModel, input("product_model", { maxLength: 200 }))}
          {field("quantity", t.quantity, input("quantity", { maxLength: 60 }))}
          {field("location", t.projectLocation, input("location", { maxLength: 200 }))}
          {field("message", t.details, textarea("message", 4), { full: true })}
        </>
      )}

      {type === "maintenance" && (
        <>
          {field("location", t.workLocation, input("location", { maxLength: 200, autoComplete: "street-address" }), { required: true })}
          {field("equipment_type", t.equipmentType, input("equipment_type", { maxLength: 120 }))}
          {field("problem_description", t.problem, textarea("problem_description", 5), { required: true, full: true })}
          <div className="flex flex-col gap-2 sm:col-span-2">
            <span className={cn("text-sm font-medium", dark ? "text-navy-100" : "text-navy-900")}>{t.attachments}</span>
            <label className={cn("flex cursor-pointer items-center gap-3 rounded-[10px] border-2 border-dashed px-4 py-4 text-sm transition-colors hover:border-navy-900", dark ? "border-white/25 text-navy-200" : "border-navy-200 text-muted")}>
              <Paperclip className="h-4 w-4" aria-hidden="true" />
              <span>{t.attachmentsHint}</span>
              <input
                type="file"
                className="sr-only"
                multiple
                accept={ATTACHMENT_RULES.image.types.join(",")}
                onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }}
                disabled={busy || files.length >= ATTACHMENT_RULES.maxFiles}
              />
            </label>
            {files.length > 0 && (
              <ul className="grid gap-2">
                {files.map((f, i) => (
                  <li key={i} className={cn("flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm", dark ? "bg-navy-800" : "bg-paper")}>
                    <span className="truncate" dir="ltr">{f.name}</span>
                    <span className="flex items-center gap-3">
                      <span className="text-xs text-muted" dir="ltr">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                      <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label="remove" className="text-muted hover:text-danger">
                        <X className="h-4 w-4" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {errors.attachments && <p className="text-sm text-danger" role="alert">{errors.attachments}</p>}
          </div>
        </>
      )}

      {(type === "general" || type === "product") && field("message", t.message, textarea("message", 5), { required: true, full: true })}

      {state === "error" && (
        <p role="alert" className="flex items-start gap-2 rounded-[10px] border border-danger/30 bg-danger/5 p-4 text-sm text-danger sm:col-span-2">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {errorMsg}
        </p>
      )}

      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className={cn("text-xs", dark ? "text-navy-300" : "text-muted")}>{t.privacy}</p>
        <button
          type="submit"
          disabled={busy}
          className={cn(
            "inline-flex h-13 min-w-48 items-center justify-center gap-2 rounded-[10px] px-8 font-extrabold transition-all hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70",
            dark ? "bg-leaf text-navy-950 hover:bg-leaf-300" : "bg-navy-900 text-white hover:bg-navy-800",
          )}
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {state === "uploading" ? t.uploading : state === "sending" ? t.sending : t.submit}
        </button>
      </div>
    </form>
  );
}

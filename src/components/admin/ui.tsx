"use client";

import { createContext, useCallback, useContext, useState, type ReactNode, type ButtonHTMLAttributes } from "react";
import { CheckCircle2, AlertCircle, X, Loader2 } from "lucide-react";
import { cn } from "@/components/ui/primitives";

// ------------------------------------------------------------------ toasts
type Toast = { id: number; kind: "ok" | "error"; text: string };
const ToastCtx = createContext<(kind: Toast["kind"], text: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((kind: Toast["kind"], text: string) => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { id, kind, text }]);
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), kind === "error" ? 7000 : 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-5 left-5 z-[100] flex w-[min(380px,calc(100vw-2.5rem))] flex-col gap-2" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={cn("pointer-events-auto flex animate-rise items-start gap-3 p-4 text-sm shadow-lg", t.kind === "ok" ? "bg-navy-900 text-white" : "bg-danger text-white")} role={t.kind === "error" ? "alert" : "status"}>
            {t.kind === "ok" ? <CheckCircle2 className="h-5 w-5 shrink-0 text-leaf" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
            <span className="flex-1">{t.text}</span>
            <button type="button" onClick={() => setItems((x) => x.filter((y) => y.id !== t.id))} aria-label="إغلاق">
              <X className="h-4 w-4 opacity-70" />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

// ----------------------------------------------------------------- buttons
type Variant = "primary" | "secondary" | "danger" | "ghost" | "leaf";
const V: Record<Variant, string> = {
  primary: "bg-navy-900 text-white hover:bg-navy-800",
  secondary: "border border-line bg-white text-navy-900 hover:border-navy-900",
  danger: "border border-danger/30 bg-white text-danger hover:bg-danger hover:text-white",
  ghost: "text-navy-800 hover:bg-navy-50",
  leaf: "bg-leaf text-navy-950 hover:bg-leaf-300",
};

export function Btn({ variant = "primary", loading, className, children, size = "md", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean; size?: "sm" | "md" }) {
  return (
    <button
      {...rest}
      disabled={rest.disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
        size === "sm" ? "h-9 px-3 text-sm" : "h-11 px-5 text-sm",
        V[variant],
        className,
      )}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Card({ title, actions, children, className }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("border border-line bg-white", className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          {title && <h2 className="font-bold">{title}</h2>}
          {actions}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function PageTitle({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn("relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50", checked ? "bg-leaf-600" : "bg-navy-200")}
    >
      <span className={cn("absolute h-5 w-5 rounded-full bg-white shadow transition-[inset-inline-start]", checked ? "start-[22px]" : "start-0.5")} />
    </button>
  );
}

export const inputCls = "h-11 w-full border border-line bg-white px-3 text-sm outline-none transition-colors focus:border-navy-900 focus:ring-4 focus:ring-navy-900/5";

export function ConfirmDialog({ open, title, body, confirmLabel = "تأكيد", danger, onConfirm, onCancel, loading }: { open: boolean; title: string; body?: string; confirmLabel?: string; danger?: boolean; onConfirm: () => void; onCancel: () => void; loading?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-navy-950/60 p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onClick={onCancel}>
      <div className="w-full max-w-md bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h2 id="confirm-title" className="text-lg font-bold">{title}</h2>
        {body && <p className="mt-2 text-sm text-muted">{body}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Btn variant="secondary" onClick={onCancel} autoFocus>إلغاء</Btn>
          <Btn variant={danger ? "danger" : "primary"} onClick={onConfirm} loading={loading} className={danger ? "bg-danger! text-white!" : ""}>{confirmLabel}</Btn>
        </div>
      </div>
    </div>
  );
}

export const STATUS_STYLE: Record<string, string> = {
  new: "bg-info/10 text-info",
  contacted: "bg-warning/15 text-warning",
  in_progress: "bg-navy-100 text-navy-800",
  completed: "bg-leaf-50 text-leaf-ink",
  cancelled: "bg-danger/10 text-danger",
};

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold whitespace-nowrap", className)}>{children}</span>;
}

"use client";

import { useMemo, useState, useTransition } from "react";
import { Copy, Loader2, RefreshCw, Trash2, Upload, X, Check } from "lucide-react";
import { uploadMedia, replaceMedia, type MediaRow } from "@/lib/admin/upload";
import { deleteMedia, mediaUsage, updateMedia } from "@/app/(admin)/admin/actions";
import { Btn, ConfirmDialog, inputCls, useToast, Badge } from "./ui";
import { cn } from "@/components/ui/primitives";

const FOLDERS = ["general", "hero", "about", "products", "brands", "services", "projects", "maintenance", "categories"];
const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

export function MediaLibrary({ initial, canDelete }: { initial: MediaRow[]; canDelete: boolean }) {
  const [items, setItems] = useState(initial);
  const [folder, setFolder] = useState<string>("all");
  const [uploadFolder, setUploadFolder] = useState("general");
  const [busy, setBusy] = useState(false);
  const [sel, setSel] = useState<MediaRow | null>(null);
  const [usage, setUsage] = useState<boolean | null>(null);
  const [alt, setAlt] = useState({ ar: "", en: "", folder: "general" });
  const [confirm, setConfirm] = useState<{ force: boolean } | null>(null);
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState(false);
  const toast = useToast();

  const folders = useMemo(() => Array.from(new Set([...FOLDERS, ...items.map((i) => i.folder)])), [items]);
  const shown = items.filter((i) => folder === "all" || i.folder === folder);

  function open(m: MediaRow) {
    setSel(m);
    setAlt({ ar: m.alt_ar ?? "", en: m.alt_en ?? "", folder: m.folder });
    setUsage(null);
    mediaUsage(m.url).then(setUsage).catch(() => setUsage(null));
  }

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    let ok = 0;
    for (const f of Array.from(files)) {
      try {
        const m = await uploadMedia(f, uploadFolder);
        setItems((x) => [m, ...x]);
        ok++;
      } catch (e) {
        toast("error", `${f.name}: ${(e as Error).message}`);
      }
    }
    setBusy(false);
    if (ok) toast("ok", `تم رفع ${ok} ملف`);
  }

  async function onReplace(file: File | undefined) {
    if (!file || !sel) return;
    setBusy(true);
    try {
      await replaceMedia(sel, file);
      const updated = { ...sel, version: sel.version + 1, size_bytes: file.size };
      setItems((x) => x.map((i) => (i.id === sel.id ? updated : i)));
      setSel(updated);
      toast("ok", "تم استبدال الصورة في كل أماكن استخدامها");
    } catch (e) {
      toast("error", (e as Error).message);
    }
    setBusy(false);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div className="border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3">
          <div className="scroll-thin flex gap-1 overflow-x-auto">
            {["all", ...folders].map((f) => (
              <button key={f} type="button" onClick={() => setFolder(f)} className={cn("px-3 py-1.5 text-sm whitespace-nowrap", folder === f ? "bg-navy-900 text-white" : "text-muted hover:bg-paper")} dir="ltr">
                {f === "all" ? "الكل" : f} <span className="opacity-60">{f === "all" ? items.length : items.filter((i) => i.folder === f).length}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <select value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)} className={cn(inputCls, "h-10 w-36")} aria-label="مجلد الرفع" dir="ltr">
              {folders.map((f) => <option key={f}>{f}</option>)}
            </select>
            <label className={cn("inline-flex h-10 cursor-pointer items-center gap-2 bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800", busy && "pointer-events-none opacity-60")}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} رفع
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
            </label>
          </div>
        </div>
        <div
          className="p-3"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onFiles(e.dataTransfer.files);
          }}
        >
          {shown.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 border border-dashed border-navy-200 py-24 text-muted">
              <Upload className="h-8 w-8" />
              <p>اسحب الصور هنا أو استخدم زر «رفع»</p>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {shown.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => open(m)} className={cn("group relative block aspect-square w-full overflow-hidden border-2 bg-paper", sel?.id === m.id ? "border-navy-900" : "border-transparent hover:border-navy-200")}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`${m.url}?v=${m.version}`} alt={m.alt_ar ?? m.file_name} className="h-full w-full object-cover" loading="lazy" />
                    <span className="absolute inset-x-0 bottom-0 truncate bg-navy-950/70 px-2 py-1 text-start text-[11px] text-white opacity-0 group-hover:opacity-100" dir="ltr">{m.file_name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <aside className="border border-line bg-white xl:sticky xl:top-24 xl:self-start">
        {!sel ? (
          <p className="p-8 text-center text-sm text-muted">اختر صورة لعرض تفاصيلها وتعديلها.</p>
        ) : (
          <div>
            <div className="relative flex aspect-video items-center justify-center bg-paper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${sel.url}?v=${sel.version}`} alt="" className="max-h-full max-w-full object-contain" />
              <button type="button" onClick={() => setSel(null)} className="absolute top-2 end-2 bg-white p-1.5" aria-label="إغلاق"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid gap-4 p-5 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate font-semibold" dir="ltr">{sel.file_name}</span>
                {usage === true && <Badge className="bg-leaf-50 text-leaf-ink">مستخدمة في الموقع</Badge>}
                {usage === false && <Badge className="bg-navy-50 text-muted">غير مستخدمة</Badge>}
              </div>
              <p className="text-xs text-muted" dir="ltr">
                {sel.mime_type} · {kb(sel.size_bytes)} {sel.width ? `· ${sel.width}×${sel.height}` : ""}
              </p>
              <div className="flex gap-2">
                <input readOnly value={sel.url} dir="ltr" className={cn(inputCls, "h-9 text-xs")} aria-label="رابط الصورة" />
                <button type="button" onClick={() => { navigator.clipboard.writeText(sel.url); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="flex h-9 w-9 shrink-0 items-center justify-center border border-line" aria-label="نسخ الرابط">
                  {copied ? <Check className="h-4 w-4 text-leaf-600" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
              <label className="grid gap-1">
                النص البديل (عربي)
                <input value={alt.ar} onChange={(e) => setAlt({ ...alt, ar: e.target.value })} className={inputCls} />
              </label>
              <label className="grid gap-1">
                Alt text (English)
                <input value={alt.en} onChange={(e) => setAlt({ ...alt, en: e.target.value })} dir="ltr" className={inputCls} />
              </label>
              <label className="grid gap-1">
                المجلد
                <input value={alt.folder} onChange={(e) => setAlt({ ...alt, folder: e.target.value.toLowerCase() })} dir="ltr" list="folders" className={inputCls} />
                <datalist id="folders">{folders.map((f) => <option key={f} value={f} />)}</datalist>
              </label>
              <Btn
                loading={pending}
                onClick={() =>
                  start(async () => {
                    const r = await updateMedia(sel.id, { alt_ar: alt.ar, alt_en: alt.en, folder: alt.folder });
                    if (r.ok) {
                      const u = { ...sel, alt_ar: alt.ar, alt_en: alt.en, folder: alt.folder };
                      setItems((x) => x.map((i) => (i.id === sel.id ? u : i)));
                      setSel(u);
                      toast("ok", "تم الحفظ");
                    } else toast("error", r.error);
                  })
                }
              >
                حفظ التفاصيل
              </Btn>
              <div className="grid grid-cols-2 gap-2 border-t border-line pt-4">
                <label className={cn("inline-flex h-11 cursor-pointer items-center justify-center gap-2 border border-line text-sm font-semibold hover:border-navy-900", busy && "pointer-events-none opacity-60")}>
                  <RefreshCw className="h-4 w-4" /> استبدال
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => { onReplace(e.target.files?.[0]); e.target.value = ""; }} />
                </label>
                {canDelete && (
                  <Btn variant="danger" onClick={() => setConfirm({ force: false })}>
                    <Trash2 className="h-4 w-4" /> حذف
                  </Btn>
                )}
              </div>
            </div>
          </div>
        )}
      </aside>

      <ConfirmDialog
        open={!!confirm}
        danger
        title={confirm?.force ? "الصورة مستخدمة في الموقع" : "حذف الصورة؟"}
        body={confirm?.force ? "حذفها سيترك أماكن فارغة في الصفحات التي تستخدمها. هل تريد الحذف على أي حال؟" : "سيتم حذف الملف نهائيًا من التخزين."}
        confirmLabel="حذف"
        loading={pending}
        onCancel={() => setConfirm(null)}
        onConfirm={() =>
          start(async () => {
            if (!sel) return;
            const r = await deleteMedia(sel.id, !!confirm?.force);
            if (r.ok) {
              setItems((x) => x.filter((i) => i.id !== sel.id));
              setSel(null);
              setConfirm(null);
              toast("ok", "تم الحذف");
            } else if (r.inUse) setConfirm({ force: true });
            else {
              toast("error", r.error);
              setConfirm(null);
            }
          })
        }
      />
    </div>
  );
}

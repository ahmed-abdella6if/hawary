"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Upload, X, Search } from "lucide-react";
import { getBrowserClient } from "@/lib/supabase/browser";
import { uploadMedia, type MediaRow } from "@/lib/admin/upload";
import { Btn, inputCls, useToast } from "./ui";
import { cn } from "@/components/ui/primitives";

export function MediaPicker({ open, onClose, onPick, multiple, folder = "general" }: { open: boolean; onClose: () => void; onPick: (urls: string[]) => void; multiple?: boolean; folder?: string }) {
  const [items, setItems] = useState<MediaRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sel, setSel] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const toast = useToast();


  // reset selection + show the spinner whenever the picker opens
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setSel([]);
      setLoading(true);
    }
  }
  useEffect(() => {
    if (!open) return;
    let alive = true;
    getBrowserClient()
      .from("media")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300)
      .then(({ data }) => {
        if (!alive) return;
        setItems((data as MediaRow[]) ?? []);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    const added: MediaRow[] = [];
    for (const f of Array.from(files)) {
      try {
        added.push(await uploadMedia(f, folder));
      } catch (e) {
        toast("error", `${f.name}: ${(e as Error).message}`);
      }
    }
    setUploading(false);
    if (added.length) {
      setItems((x) => [...added, ...x]);
      setSel((s) => (multiple ? [...s, ...added.map((a) => a.url)] : [added[0].url]));
      toast("ok", `تم رفع ${added.length} ملف`);
    }
  }

  if (!open) return null;
  const shown = items.filter((m) => !q || m.file_name.toLowerCase().includes(q.toLowerCase()) || m.folder.includes(q.toLowerCase()));

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-navy-950/60 p-4" role="dialog" aria-modal="true" aria-label="مكتبة الوسائط" onClick={onClose}>
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
          <h2 className="font-bold">اختيار {multiple ? "صور" : "صورة"} من المكتبة</h2>
          <div className="flex items-center gap-2">
            <label className="relative">
              <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث" className={cn(inputCls, "h-10 w-44 ps-9")} />
            </label>
            <label className={cn("inline-flex h-10 cursor-pointer items-center gap-2 bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800", uploading && "pointer-events-none opacity-60")}>
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} رفع صور
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
            </label>
            <button type="button" onClick={onClose} aria-label="إغلاق" className="flex h-10 w-10 items-center justify-center hover:bg-paper">
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex h-60 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted" /></div>
          ) : shown.length === 0 ? (
            <p className="py-20 text-center text-muted">لا توجد صور بعد. ارفع أول صورة من الزر بالأعلى.</p>
          ) : (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
              {shown.map((m) => {
                const on = sel.includes(m.url);
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => setSel((s) => (multiple ? (on ? s.filter((x) => x !== m.url) : [...s, m.url]) : [m.url]))}
                      className={cn("relative block aspect-square w-full overflow-hidden border-2 bg-paper", on ? "border-leaf-600" : "border-transparent hover:border-navy-200")}
                      aria-pressed={on}
                      title={m.file_name}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`${m.url}?v=${m.version}`} alt={m.alt_ar ?? m.file_name} className="h-full w-full object-cover" loading="lazy" />
                      {on && <span className="absolute top-1.5 end-1.5 flex h-6 w-6 items-center justify-center bg-leaf-600 text-white"><Check className="h-4 w-4" /></span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <footer className="flex items-center justify-between gap-3 border-t border-line p-4">
          <span className="text-sm text-muted">{sel.length ? `تم اختيار ${sel.length}` : "اختر صورة"}</span>
          <div className="flex gap-2">
            <Btn variant="secondary" onClick={onClose}>إلغاء</Btn>
            <Btn disabled={!sel.length} onClick={() => { onPick(sel); onClose(); }}>استخدام</Btn>
          </div>
        </footer>
      </div>
    </div>
  );
}

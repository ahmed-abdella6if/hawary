"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, Expand } from "lucide-react";
import { cn } from "@/components/ui/primitives";

/** Product/project image gallery: main image, thumbnails, keyboard-accessible lightbox. */
export function Gallery({ images, alt, contain }: { images: string[]; alt: string; contain?: boolean }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const n = images.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") go(document.dir === "rtl" ? -1 : 1);
      if (e.key === "ArrowLeft") go(document.dir === "rtl" ? 1 : -1);
    };
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, go]);

  if (!n) return null;
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)} className={cn("group relative block aspect-[4/3] w-full overflow-hidden", contain ? "bg-white" : "bg-navy-900")} aria-label={`${alt} — ${i + 1}/${n}`}>
        <Image src={images[i]} alt={alt} fill priority sizes="(min-width:1024px) 55vw, 100vw" className={cn("transition-transform duration-700 group-hover:scale-[1.02]", contain ? "object-contain p-8" : "object-cover")} />
        <span className="absolute end-4 bottom-4 flex h-10 w-10 items-center justify-center bg-navy-900/80 text-white opacity-0 transition-opacity group-hover:opacity-100">
          <Expand className="h-4 w-4" aria-hidden="true" />
        </span>
      </button>
      {n > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, idx) => (
            <li key={src + idx}>
              <button type="button" onClick={() => setI(idx)} aria-label={`${idx + 1}`} aria-current={idx === i} className={cn("relative block aspect-square w-full overflow-hidden border-2 transition-colors", idx === i ? "border-navy-900" : "border-transparent opacity-70 hover:opacity-100", contain ? "bg-white" : "bg-navy-900")}>
                <Image src={src} alt="" fill sizes="120px" className={contain ? "object-contain p-2" : "object-cover"} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <div role="dialog" aria-modal="true" aria-label={alt} className="fixed inset-0 z-[80] flex items-center justify-center bg-navy-950/95 p-4" onClick={() => setOpen(false)}>
          <button type="button" className="absolute end-4 top-4 flex h-12 w-12 items-center justify-center text-white" onClick={() => setOpen(false)} aria-label="Close" autoFocus>
            <X className="h-6 w-6" />
          </button>
          <div className="relative h-[80vh] w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
            <Image src={images[i]} alt={alt} fill sizes="100vw" className="object-contain" />
          </div>
          {n > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute start-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-white/20 text-white hover:border-leaf" aria-label="Previous">
                <ChevronRight className="h-6 w-6 ltr:rotate-180" />
              </button>
              <button type="button" onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute end-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-white/20 text-white hover:border-leaf" aria-label="Next">
                <ChevronLeft className="h-6 w-6 ltr:rotate-180" />
              </button>
              <p className="font-display-latin absolute bottom-6 text-sm text-navy-200" dir="ltr">{i + 1} / {n}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

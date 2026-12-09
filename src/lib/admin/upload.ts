"use client";

import { getBrowserClient } from "@/lib/supabase/browser";
import { registerMedia, updateMedia } from "@/app/(admin)/admin/actions";

export const MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/svg+xml", "image/gif"];
export const MEDIA_MAX = 10 * 1024 * 1024;
const MAX_EDGE = 2400;

export type MediaRow = {
  id: string; path: string; url: string; file_name: string; mime_type: string; size_bytes: number; width: number | null; height: number | null;
  alt_ar: string | null; alt_en: string | null; folder: string; version: number; created_at: string;
};

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

/** Downscale large photos and convert JPEG/PNG to WebP in the browser before upload. SVG/GIF/AVIF are kept as-is. */
export async function optimizeImage(file: File): Promise<{ blob: Blob; type: string; ext: string; width?: number; height?: number }> {
  if (!MEDIA_TYPES.includes(file.type)) throw new Error("نوع الملف غير مدعوم. المسموح: JPG, PNG, WebP, AVIF, SVG, GIF");
  if (file.type === "image/svg+xml") return { blob: file, type: file.type, ext: "svg" };
  const img = await loadImage(file);
  const { naturalWidth: w, naturalHeight: h } = img;
  if (file.type === "image/gif" || file.type === "image/avif") return { blob: file, type: file.type, ext: file.type.split("/")[1], width: w, height: h };
  const scale = Math.min(1, MAX_EDGE / Math.max(w, h));
  const cw = Math.round(w * scale), ch = Math.round(h * scale);
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { blob: file, type: file.type, ext: file.type.split("/")[1], width: w, height: h };
  ctx.drawImage(img, 0, 0, cw, ch);
  const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/webp", 0.86));
  if (!blob || (blob.size > file.size && scale === 1)) return { blob: file, type: file.type, ext: file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1], width: w, height: h };
  return { blob, type: "image/webp", ext: "webp", width: cw, height: ch };
}

const safeName = (n: string) => n.replace(/\.[^.]+$/, "").slice(0, 120);

export async function uploadMedia(file: File, folder = "general"): Promise<MediaRow> {
  const opt = await optimizeImage(file);
  if (opt.blob.size > MEDIA_MAX) throw new Error("حجم الصورة أكبر من 10MB حتى بعد الضغط");
  const path = `${folder}/${new Date().getFullYear()}/${crypto.randomUUID()}.${opt.ext}`;
  const { error } = await getBrowserClient().storage.from("media").upload(path, opt.blob, { contentType: opt.type, cacheControl: "3600", upsert: false });
  if (error) throw new Error(error.message);
  const r = await registerMedia({ path, url: "", file_name: safeName(file.name), mime_type: opt.type, size_bytes: opt.blob.size, width: opt.width, height: opt.height, folder });
  if (!r.ok || !r.media) throw new Error(r.ok ? "تعذر تسجيل الملف" : r.error);
  return r.media as MediaRow;
}

/** Overwrite an existing file in place: every page that uses its URL shows the new image (CDN cache ≤ 1h). */
export async function replaceMedia(m: MediaRow, file: File) {
  // The URL (and file extension) stay the same; the stored Content-Type tells browsers the real format.
  const opt = await optimizeImage(file);
  const { error } = await getBrowserClient().storage.from("media").upload(m.path, opt.blob, { contentType: opt.type, cacheControl: "3600", upsert: true });
  if (error) throw new Error(error.message);
  const r = await updateMedia(m.id, { replaced: { size_bytes: opt.blob.size, width: opt.width, height: opt.height, mime_type: opt.type } });
  if (!r.ok) throw new Error(r.error);
}

import Link from "next/link";
import { Leaf } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      <div className="absolute inset-0 bg-grid" aria-hidden="true" />
      <div className="container-x relative flex min-h-[70svh] flex-col items-start justify-center py-24">
        <p className="font-display-latin text-[clamp(6rem,18vw,14rem)] leading-none font-black text-white/10">404</p>
        <Leaf className="mt-6 h-6 w-5" />
        <h1 className="mt-6 text-4xl font-bold">الصفحة غير موجودة</h1>
        <p className="mt-3 text-lg text-navy-200" lang="en" dir="ltr">Page not found</p>
        <div className="mt-10 flex gap-3">
          <Link href="/ar" className="inline-flex h-12 items-center bg-leaf px-6 font-semibold text-navy-950">العودة إلى الرئيسية</Link>
          <Link href="/en" className="inline-flex h-12 items-center border border-white/30 px-6 font-semibold" dir="ltr">Home</Link>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { pick } from "@/lib/i18n/config";
import type { Category, Product, Project } from "@/lib/types";
import { Media, cn } from "@/components/ui/primitives";
import { artFor, artForSlug } from "@/components/art/TechArt";

const r = (x: unknown) => x as Record<string, unknown>;

export function CategoryCard({ c, locale, index, large, placeholder }: { c: Category; locale: Locale; index: number; large?: boolean; placeholder: string }) {
  return (
    <Link
      href={`/${locale}/products?category=${c.slug}`}
      className={cn("group relative flex flex-col overflow-hidden rounded-[18px] bg-navy-950 text-white shadow-[0_4px_20px_rgb(7_30_52/0.1)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-[0_16px_45px_rgb(11_61_107/0.25)]", // the parent grid sets the row height; a fixed height here would spill over the next card
        large && "sm:row-span-2")}
      data-reveal
      style={{ ["--reveal-delay" as string]: `${index * 70}ms` }}
    >
      <Media
        src={c.image_url}
        alt={pick(r(c), "name", locale)}
        art={artFor(c.icon)}
        reveal={false}
        className="absolute inset-0 transition-transform duration-[1.2s] ease-[var(--ease-out-quart)] group-hover:scale-[1.04]"
        sizes={large ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 100vw"}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 to-transparent" />
      <div className="relative mt-auto flex items-end justify-between gap-4 p-7">
        <div>
          <span className="font-display-latin text-sm font-bold text-gold">{String(index + 1).padStart(2, "0")}</span>
          <h3 className={cn("mt-1.5 font-extrabold", large ? "text-2xl sm:text-3xl" : "text-xl")}>{pick(r(c), "name", locale)}</h3>
          {large && <p className="mt-3 line-clamp-3 max-w-md text-sm leading-relaxed text-navy-200 sm:text-base">{pick(r(c), "description", locale)}</p>}
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/10 backdrop-blur transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-white">
          <ArrowUpRight className="h-5 w-5 rtl:-scale-x-100" aria-hidden="true" />
        </span>
      </div>
      {!c.image_url && <span className="sr-only">{placeholder}</span>}
    </Link>
  );
}

export function ProductCard({ p, locale, index = 0 }: { p: Product; locale: Locale; index?: number }) {
  const name = pick(r(p), "name", locale);
  return (
    <Link
      href={`/${locale}/products/${p.slug}`}
      className="card card-hover group flex flex-col overflow-hidden"
      data-reveal
      style={{ ["--reveal-delay" as string]: `${(index % 4) * 60}ms` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-paper">
        <Media
          src={p.images?.[0]}
          alt={name}
          art={artForSlug(p.category?.slug)}
          reveal={false}
          className="absolute inset-0"
          imgClassName="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 100vw"
        />
        {p.brand && (
          <span className="font-display-latin absolute top-3 start-3 rounded-full bg-white/95 px-3 py-1 text-[0.7rem] font-black tracking-[0.1em] text-navy-900 shadow">
            {p.brand.name}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4.5">
        <h3 className="text-[0.95rem] leading-snug font-black text-navy-900">{name}</h3>
        <p className="line-clamp-2 text-[0.8rem] leading-[1.6] text-muted">{pick(r(p), "summary", locale)}</p>
        {p.category && (
          <p className="mt-1">
            <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-[0.7rem] font-extrabold text-sky-ink">{pick(r(p.category), "name", locale)}</span>
          </p>
        )}
        <span className="mt-auto flex items-center gap-2 pt-3 text-[0.82rem] font-extrabold text-sky-ink">
          {locale === "ar" ? "عرض التفاصيل" : "View details"}
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 rtl:-scale-x-100" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export function ProjectCard({ p, locale, index = 0, tall }: { p: Project; locale: Locale; index?: number; tall?: boolean }) {
  const title = pick(r(p), "title", locale);
  const loc = pick(r(p), "location", locale);
  return (
    <Link
      href={`/${locale}/projects/${p.slug}`}
      className={cn("group relative block overflow-hidden rounded-[18px] bg-navy-950 text-white shadow-[0_4px_20px_rgb(7_30_52/0.1)]", tall ? "aspect-[3/4]" : "aspect-[4/3]")}
      data-reveal
      style={{ ["--reveal-delay" as string]: `${(index % 3) * 80}ms` }}
    >
      <Media
        src={p.cover_image_url || p.images?.[0]}
        alt={title}
        art="contracting"
        reveal={false}
        className="absolute inset-0"
        imgClassName="transition-transform duration-[1.2s] group-hover:scale-105"
        sizes="(min-width:1024px) 33vw, 100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6">
        {p.category && <p className="text-sm font-bold text-gold">{pick(r(p.category), "name", locale)}</p>}
        <h3 className="mt-2 text-xl leading-snug font-bold">{title}</h3>
        {loc && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-navy-200">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {loc}
          </p>
        )}
      </div>
    </Link>
  );
}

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
      className={cn("group relative flex flex-col overflow-hidden bg-navy-900 text-white", large ? "min-h-[440px] lg:row-span-2 lg:min-h-0" : "min-h-[300px]")}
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
          <span className="font-display-latin text-sm text-leaf">{String(index + 1).padStart(2, "0")}</span>
          <h3 className={cn("mt-2 font-bold", large ? "text-3xl" : "text-xl")}>{pick(r(c), "name", locale)}</h3>
          {large && <p className="mt-3 max-w-md text-navy-200">{pick(r(c), "description", locale)}</p>}
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-white/25 transition-colors group-hover:border-leaf group-hover:bg-leaf group-hover:text-navy-950">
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
      className="group flex flex-col border border-line bg-white transition-[border-color,box-shadow] duration-300 hover:border-navy-900 hover:shadow-[0_24px_48px_-32px_rgb(13_46_63/0.45)]"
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
          imgClassName="object-contain! p-6 bg-white transition-transform duration-700 group-hover:scale-105"
          sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 100vw"
        />
        {p.brand && (
          <span className="font-display-latin absolute top-4 start-4 bg-navy-900 px-2.5 py-1 text-[0.7rem] font-bold tracking-[0.15em] text-white">
            {p.brand.name}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-6">
        {p.category && <p className="text-sm text-leaf-ink">{pick(r(p.category), "name", locale)}</p>}
        <h3 className="text-lg leading-snug font-bold text-navy-900">{name}</h3>
        <p className="line-clamp-2 text-sm text-muted">{pick(r(p), "summary", locale)}</p>
        <span className="mt-auto flex items-center gap-2 pt-4 text-sm font-semibold text-navy-900">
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
      className={cn("group relative block overflow-hidden bg-navy-900 text-white", tall ? "aspect-[3/4]" : "aspect-[4/3]")}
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
        {p.category && <p className="text-sm text-leaf">{pick(r(p.category), "name", locale)}</p>}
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

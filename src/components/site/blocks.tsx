import Link from "next/link";
import { ChevronLeft, Phone } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { ButtonLink, Eyebrow, Leaf, Media, cn } from "@/components/ui/primitives";
import type { ArtKind } from "@/components/art/TechArt";
import { SocialIcon } from "./SocialIcons";
import { telLink } from "@/lib/phone";

/** Interior page header: navy band with breadcrumb, title and a cut-corner visual. */
export function PageHero({
  locale, eyebrow, title, description, image, art = "pump", crumbs = [], compact,
}: {
  locale: Locale; eyebrow?: string; title: string; description?: string; image?: string | null; art?: ArtKind;
  crumbs?: { label: string; href?: string }[]; compact?: boolean;
}) {
  const dict = getDictionary(locale);
  const all = [{ label: dict.nav.home, href: `/${locale}` }, ...crumbs];
  return (
    <section className="relative overflow-hidden bg-navy-900 text-white">
      <div className="absolute inset-0 bg-grid" aria-hidden="true" />
      <p aria-hidden="true" className="font-display-latin pointer-events-none absolute -top-[0.12em] end-[-0.03em] text-[clamp(7rem,20vw,19rem)] leading-none font-black text-white/[0.03] select-none">
        1989
      </p>
      <div className={cn("container-x relative grid items-end gap-12", compact ? "py-16 md:py-20" : "py-16 md:py-24 lg:grid-cols-12")}>
        <div className={cn(!compact && "lg:col-span-7")}>
          <nav aria-label="Breadcrumb" className="mb-10 animate-rise">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-navy-300">
              {all.map((c, i) => (
                <li key={i} className="flex items-center gap-2">
                  {i > 0 && <ChevronLeft className="h-3.5 w-3.5 ltr:rotate-180" aria-hidden="true" />}
                  {c.href && i < all.length - 1 ? (
                    <Link href={c.href} className="hover:text-leaf">{c.label}</Link>
                  ) : (
                    <span aria-current="page" className="text-white">{c.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          {eyebrow && <Eyebrow tone="dark">{eyebrow}</Eyebrow>}
          <h1 className="mt-6 animate-rise text-[clamp(2.1rem,4.6vw,4rem)] leading-[1.15] font-bold [animation-delay:80ms]">{title}</h1>
          {description && <p className="mt-6 max-w-2xl animate-rise text-lg leading-relaxed text-navy-200 [animation-delay:160ms]">{description}</p>}
        </div>
        {!compact && (
          <div className="relative lg:col-span-5">
            <Media src={image} alt={title} art={art} priority className="aspect-[5/4] cut-corner" sizes="(min-width:1024px) 40vw, 100vw" />
            <span className="absolute -bottom-3 start-6 flex items-center gap-2 bg-leaf px-3 py-1.5 text-xs font-bold text-navy-950">
              <Leaf className="h-3 w-2.5 [&_path]:fill-navy-950" /> EST. 1989
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

export function CtaBand({
  locale, title, description, ctaLabel, ctaHref, phone, whatsapp,
}: { locale: Locale; title: string; description?: string; ctaLabel: string; ctaHref: string; phone?: string | null; whatsapp?: string | null }) {
  const dict = getDictionary(locale);
  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      <div className="absolute inset-0 bg-grid opacity-70" aria-hidden="true" />
      <div className="absolute -start-24 top-0 h-full w-[46%] -skew-x-[24deg] bg-navy-900/80 rtl:skew-x-[24deg]" aria-hidden="true" />
      <div className="container-x relative grid items-center gap-10 py-20 md:py-24 lg:grid-cols-12">
        <div className="lg:col-span-7" data-reveal>
          <Leaf className="h-7 w-5" />
          <h2 className="mt-6 text-[clamp(1.9rem,3.6vw,3rem)] leading-tight font-bold">{title}</h2>
          {description && <p className="mt-5 max-w-xl text-lg text-navy-200">{description}</p>}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end" data-reveal>
          <ButtonLink href={href(locale, ctaHref)} variant="leaf">
            {ctaLabel}
          </ButtonLink>
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex h-13 items-center justify-center gap-2 border border-white/30 px-6 font-semibold transition-colors hover:border-leaf hover:text-leaf">
              <SocialIcon name="whatsapp" className="h-4 w-4" /> {dict.common.whatsapp}
            </a>
          ) : phone ? (
            <a href={telLink(phone)} className="inline-flex h-13 items-center justify-center gap-2 border border-white/30 px-6 font-semibold hover:border-leaf hover:text-leaf" dir="ltr">
              <Phone className="h-4 w-4" aria-hidden="true" /> {phone}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** Resolve CMS links: internal paths get the locale prefix. */
export function href(locale: Locale, h: unknown, fallback = "/contact") {
  const v = typeof h === "string" && h.trim() ? h.trim() : fallback;
  if (/^(https?:|mailto:|tel:|#)/.test(v)) return v;
  const p = v.startsWith("/") ? v : `/${v}`;
  return `/${locale}${p === "/" ? "" : p}`;
}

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
    <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 to-navy-900 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_0%,rgb(30_144_255/0.2),transparent_55%)]" aria-hidden="true" />
      <div className={cn("container-x relative grid items-end gap-12", compact ? "py-16 md:py-20" : "py-16 md:py-24 lg:grid-cols-12")}>
        <div className={cn(!compact && "lg:col-span-7")}>
          <nav aria-label="Breadcrumb" className="mb-10 animate-rise">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-navy-300">
              {all.map((c, i) => (
                <li key={i} className="flex items-center gap-2">
                  {i > 0 && <ChevronLeft className="h-3.5 w-3.5 ltr:rotate-180" aria-hidden="true" />}
                  {c.href && i < all.length - 1 ? (
                    <Link href={c.href} className="hover:text-white">{c.label}</Link>
                  ) : (
                    <span aria-current="page" className="text-white">{c.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          {eyebrow && <Eyebrow tone="dark">{eyebrow}</Eyebrow>}
          <h1 className="mt-5 animate-rise text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.25] font-black [animation-delay:80ms]">{title}</h1>
          <div className="divider-grad mt-5" aria-hidden="true" />
          {description && <p className="mt-5 max-w-2xl animate-rise text-[1.05rem] leading-[1.9] text-navy-300 [animation-delay:160ms]">{description}</p>}
        </div>
        {!compact && (
          <div className="relative lg:col-span-5">
            <Media src={image} alt={title} art={art} priority className="aspect-[5/4] cut-corner" sizes="(min-width:1024px) 40vw, 100vw" />
            <span className="btn-gold absolute -bottom-3 start-6 rounded-full px-4 py-1.5 text-xs font-extrabold text-white">
              {locale === "ar" ? "منذ 1989" : "EST. 1989"}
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
    <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 to-navy-900 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_100%,rgb(240_165_0/0.14),transparent_55%)]" aria-hidden="true" />
      <div className="container-x relative grid items-center gap-10 py-20 md:py-24 lg:grid-cols-12">
        <div className="lg:col-span-7" data-reveal>
          <h2 className="text-[clamp(1.75rem,3.4vw,2.6rem)] leading-[1.3] font-black">{title}</h2>
          <div className="divider-grad mt-4" aria-hidden="true" />
          {description && <p className="mt-4 max-w-xl text-[1.05rem] leading-[1.9] text-navy-300">{description}</p>}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end" data-reveal>
          <ButtonLink href={href(locale, ctaHref)} variant="leaf">
            {ctaLabel}
          </ButtonLink>
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-wa inline-flex h-12 items-center justify-center gap-2 rounded-[10px] px-6 font-extrabold text-white transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgb(37_211_102/0.4)]">
              <SocialIcon name="whatsapp" className="h-4 w-4" /> {dict.common.whatsapp}
            </a>
          ) : phone ? (
            <a href={telLink(phone)} className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border-2 border-white/30 px-6 font-extrabold hover:border-white hover:bg-white/10" dir="ltr">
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

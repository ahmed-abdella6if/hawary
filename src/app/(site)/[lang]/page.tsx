import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Award, ShieldCheck, Wrench, BadgeCheck } from "lucide-react";
import { isLocale, pick, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getBrands, getCategories, getContactInfo, getPageContent, getProducts, getProjects, getServices } from "@/lib/data";
import type { Brand, Category, Product, Project, SectionData, Service } from "@/lib/types";
import { ButtonLink, Leaf, Media, SectionHeading, cn } from "@/components/ui/primitives";
import { CategoryCard, ProductCard, ProjectCard } from "@/components/site/cards";
import { CtaBand, href } from "@/components/site/blocks";
import { HeroSlides } from "@/components/site/HeroSlides";
import { TechArt, artFor } from "@/components/art/TechArt";
import { pageMetadata } from "@/lib/seo";
import { waLink } from "@/lib/phone";

export const revalidate = 300;

type R = Record<string, unknown>;
const t = (d: R | undefined, f: string, l: Locale) => pick(d, f, l);
const arr = <T = R,>(v: unknown) => (Array.isArray(v) ? (v as T[]) : []);

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const content = await getPageContent("home");
  const hero = content["home.hero"];
  return pageMetadata({
    locale: lang,
    title: lang === "ar" ? "الهواري | خبرة منذ 1989 — مواتير وطلمبات المياه وتوريدات الري الحديث" : "AL HAWARY | Since 1989 — Water Pumps, Submersible Motors & Irrigation",
    description: t(hero, "description", lang),
    image: arr<string>(hero.images)[0],
  });
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang;
  const dict = getDictionary(locale);
  const [content, categories, brands, services, featuredProducts, projects, contact] = await Promise.all([
    getPageContent("home"),
    getCategories(),
    getBrands(),
    getServices({ featured: true }),
    getProducts({ featured: true, limit: 8 }),
    getProjects({ featured: true, limit: 6 }),
    getContactInfo(),
  ]);

  const ordered = Object.entries(content)
    .filter(([k, v]) => k !== "home.hero" && v.__visible !== false)
    .sort(([, a], [, b]) => (a.__order ?? 0) - (b.__order ?? 0));

  let n = 0;
  const idx = () => String(++n).padStart(2, "0");

  const render = (key: string, d: SectionData) => {
    switch (key) {
      case "home.trust":
        return <Trust key={key} d={d} locale={locale} />;
      case "home.intro":
        return <Intro key={key} d={d} locale={locale} index={idx()} />;
      case "home.brands":
        return brands.length ? <Brands key={key} d={d} locale={locale} brands={brands} index={idx()} /> : null;
      case "home.products":
        return <Products key={key} d={d} locale={locale} categories={categories} featured={featuredProducts} index={idx()} placeholder={dict.common.placeholderNote} />;
      case "home.services":
        return services.length ? <Services key={key} d={d} locale={locale} services={services} index={idx()} /> : null;
      case "home.maintenance":
        return <Maintenance key={key} d={d} locale={locale} index={idx()} />;
      case "home.why":
        return <Why key={key} d={d} locale={locale} index={idx()} />;
      case "home.projects":
        return projects.length ? <Projects key={key} d={d} locale={locale} projects={projects} index={idx()} /> : null;
      case "home.cta":
        return (
          <CtaBand
            key={key}
            locale={locale}
            title={t(d, "title", locale)}
            description={t(d, "description", locale)}
            ctaLabel={t(d, "cta_label", locale)}
            ctaHref={(d.cta_href as string) || "/contact"}
            phone={contact.phones[0]}
            whatsapp={waLink(contact.whatsapp)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Hero d={content["home.hero"]} locale={locale} />
      {ordered.map(([k, d]) => render(k, d))}
    </>
  );
}

/* ------------------------------------------------------------------ HERO */
function Hero({ d, locale }: { d: SectionData; locale: Locale }) {
  const images = arr<string>(d.images).filter(Boolean);
  const hasPhoto = images.length > 0;
  const title = t(d, "title", locale);
  return (
    <section className="relative isolate overflow-hidden bg-navy-950 text-white">
      {hasPhoto ? (
        <>
          <HeroSlides images={images} alt={title} />
          <div className="absolute inset-0 bg-gradient-to-l from-navy-950/30 via-navy-950/75 to-navy-950/95 ltr:bg-gradient-to-r" aria-hidden="true" />
        </>
      ) : (
        <div className="absolute inset-0 bg-grid" aria-hidden="true" />
      )}

      <div className="container-x relative grid min-h-[calc(100svh-var(--header-h)-40px)] items-center gap-12 py-20 lg:grid-cols-12 lg:py-24">
        <div className={cn(hasPhoto ? "lg:col-span-8" : "lg:col-span-7")}>
          <p className="flex animate-rise items-center gap-3 text-sm font-semibold tracking-[0.25em] text-navy-200">
            <Leaf className="h-4 w-3" />
            <span className="font-display-latin">{t(d, "eyebrow", locale) || "AL HAWARY • EST. 1989"}</span>
          </p>
          <h1 className="mt-8 animate-rise text-[clamp(2.5rem,6.2vw,5.4rem)] leading-[1.08] font-bold [animation-delay:100ms]">{title}</h1>
          <p className="mt-8 max-w-2xl animate-rise text-[clamp(1.05rem,1.5vw,1.3rem)] leading-relaxed text-navy-200 [animation-delay:200ms]">{t(d, "description", locale)}</p>
          <div className="mt-11 flex animate-rise flex-col gap-3 [animation-delay:300ms] sm:flex-row">
            <ButtonLink href={href(locale, d.primary_href, "/products")} variant="leaf">{t(d, "primary_label", locale)}</ButtonLink>
            <ButtonLink href={href(locale, d.secondary_href, "/contact")} variant="outline-light">{t(d, "secondary_label", locale)}</ButtonLink>
          </div>
        </div>

        {!hasPhoto && (
          <div className="relative hidden lg:col-span-5 lg:block">
            <div className="relative aspect-[4/5] animate-rise cut-corner [animation-delay:250ms]">
              <TechArt kind="well" tone="deep" className="absolute inset-0 border border-white/10" />
            </div>
            <div className="absolute -start-10 bottom-14 bg-white p-6 text-navy-900 shadow-2xl">
              <p className="font-display-latin text-5xl leading-none font-black">1989</p>
              <p className="mt-2 text-sm text-muted">{locale === "ar" ? "بداية رحلة الخبرة" : "Where it all began"}</p>
            </div>
          </div>
        )}
      </div>

      {/* giant 1989 */}
      <p aria-hidden="true" className="font-display-latin pointer-events-none absolute -bottom-[0.22em] start-[-0.03em] text-[clamp(9rem,26vw,25rem)] leading-none font-black text-transparent [-webkit-text-stroke:2px_rgb(255_255_255/0.1)] select-none">
        1989
      </p>
    </section>
  );
}

/* ----------------------------------------------------------------- TRUST */
const TRUST_ICONS = [Award, BadgeCheck, Wrench, ShieldCheck];
function Trust({ d, locale }: { d: SectionData; locale: Locale }) {
  const items = arr(d.items);
  if (!items.length) return null;
  return (
    <section aria-label={locale === "ar" ? "مؤشرات الثقة" : "Why customers trust us"} className="relative z-10 bg-white">
      <div className="container-x">
        <ul className="-mt-px grid border-x border-b border-line sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => {
            const Icon = TRUST_ICONS[i % 4];
            const value = (it.value as string) || "";
            return (
              <li key={i} className="group relative border-line p-8 not-last:border-b sm:even:border-s lg:border-b-0 lg:not-first:border-s" data-reveal style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}>
                <span className="absolute inset-x-0 top-0 h-[3px] origin-[inline-start] scale-x-0 bg-leaf transition-transform duration-500 group-hover:scale-x-100" aria-hidden="true" />
                <div className="flex h-14 items-center">
                  {value ? (
                    <p className="font-display-latin text-5xl leading-none font-black text-navy-900">{value}</p>
                  ) : (
                    <Icon className="h-10 w-10 text-navy-900" strokeWidth={1.4} aria-hidden="true" />
                  )}
                </div>
                <h3 className="mt-5 text-lg font-bold text-navy-900">{t(it, "title", locale)}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{t(it, "description", locale)}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- INTRO */
function Intro({ d, locale, index }: { d: SectionData; locale: Locale; index: string }) {
  const years = new Date().getFullYear() - 1989;
  return (
    <section className="section-y overflow-hidden bg-white">
      <div className="container-x grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
        <div className="relative lg:col-span-6">
          <Media src={d.image as string} alt={t(d, "title", locale)} art="workshop" className="aspect-[4/5] cut-corner sm:aspect-[5/4] lg:aspect-[4/5]" />
          <div className="absolute -bottom-8 end-0 w-56 bg-navy-900 p-7 text-white sm:end-8" data-reveal>
            <p className="font-display-latin text-6xl leading-none font-black text-leaf">{years}</p>
            <p className="mt-3 text-sm leading-snug text-navy-200">{getDictionary(locale).common.years}</p>
          </div>
        </div>
        <div className="lg:col-span-6">
          <SectionHeading eyebrow={t(d, "eyebrow", locale)} index={index} title={t(d, "title", locale)} />
          <p className="mt-7 text-lg leading-[1.95] text-navy-800" data-reveal>{t(d, "body", locale)}</p>
          <div className="mt-10 grid grid-cols-3 border-y border-line" data-reveal>
            {[
              ["1989", locale === "ar" ? "سنة التأسيس" : "Founded"],
              ["02", locale === "ar" ? "علامات معتمدة" : "Authorized brands"],
              ["360°", locale === "ar" ? "توريد • تركيب • صيانة" : "Supply • Install • Service"],
            ].map(([v, l], i) => (
              <div key={i} className={cn("py-6", i > 0 && "border-s border-line ps-5")}>
                <p className="font-display-latin text-2xl font-black text-navy-900 sm:text-3xl">{v}</p>
                <p className="mt-1 text-xs text-muted sm:text-sm">{l}</p>
              </div>
            ))}
          </div>
          {t(d, "cta_label", locale) && (
            <div className="mt-10" data-reveal>
              <ButtonLink href={href(locale, d.cta_href, "/about")} variant="ghost">{t(d, "cta_label", locale)}</ButtonLink>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- BRANDS */
function Brands({ d, locale, brands, index }: { d: SectionData; locale: Locale; brands: Brand[]; index: string }) {
  const dict = getDictionary(locale);
  return (
    <section className="section-y relative overflow-hidden bg-navy-900 text-white">
      <div className="absolute inset-0 bg-grid" aria-hidden="true" />
      <div className="container-x relative">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <SectionHeading tone="dark" eyebrow={t(d, "eyebrow", locale)} index={index} title={t(d, "title", locale)} className="lg:col-span-7" />
          <p className="text-lg text-navy-200 lg:col-span-5" data-reveal>{t(d, "description", locale)}</p>
        </div>
        <div className={cn("mt-16 grid gap-px bg-white/10", brands.length > 1 && "md:grid-cols-2")}>
          {brands.map((b, i) => (
            <Link
              key={b.id}
              href={`/${locale}/brands/${b.slug}`}
              className="group relative flex min-h-[360px] flex-col justify-between overflow-hidden bg-navy-900 p-10 transition-colors duration-500 hover:bg-navy-800 md:p-14"
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 120}ms` }}
            >
              <div className="flex items-start justify-between gap-6">
                <span className="flex items-center gap-2 border border-leaf/40 px-3 py-1.5 text-xs font-semibold text-leaf">
                  <Leaf className="h-3 w-2.5" /> {pick(b, "tagline", locale) || dict.common.authorizedDistributor}
                </span>
                <span className="font-display-latin text-sm text-navy-300">{b.country}</span>
              </div>
              <div className="my-10 flex h-24 items-center">
                {b.logo_url ? (
                  <span className="inline-flex bg-white px-6 py-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.logo_url} alt={`${b.name} logo`} className="h-14 w-auto object-contain" loading="lazy" />
                  </span>
                ) : (
                  <span className="font-display-latin text-[clamp(3rem,7vw,5.5rem)] leading-none font-black tracking-tight text-white transition-colors group-hover:text-leaf">
                    {b.name}
                  </span>
                )}
              </div>
              <div className="flex items-end justify-between gap-6">
                <p className="max-w-md text-navy-200">{pick(b, "description", locale)}</p>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-white/25 transition-colors group-hover:border-leaf group-hover:bg-leaf group-hover:text-navy-950">
                  <ArrowUpRight className="h-5 w-5 rtl:-scale-x-100" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- PRODUCTS */
function Products({ d, locale, categories, featured, index, placeholder }: { d: SectionData; locale: Locale; categories: Category[]; featured: Product[]; index: string; placeholder: string }) {
  const dict = getDictionary(locale);
  return (
    <section className="section-y bg-paper">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading eyebrow={t(d, "eyebrow", locale)} index={index} title={t(d, "title", locale)} description={t(d, "description", locale)} />
          <ButtonLink href={`/${locale}/products`} variant="ghost" className="shrink-0">{dict.common.viewAll}</ButtonLink>
        </div>
        {categories.length > 0 && (
          <div className="mt-14 grid auto-rows-[300px] gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.slice(0, 6).map((c, i) => (
              <CategoryCard key={c.id} c={c} locale={locale} index={i} large={i === 0} placeholder={placeholder} />
            ))}
          </div>
        )}
        {featured.length > 0 && (
          <div className="mt-20">
            <h3 className="flex items-center gap-3 text-xl font-bold text-navy-900">
              <Leaf className="h-4 w-3" /> {locale === "ar" ? "منتجات مختارة" : "Featured products"}
            </h3>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.slice(0, 4).map((p, i) => (
                <ProductCard key={p.id} p={p} locale={locale} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- SERVICES */
function Services({ d, locale, services, index }: { d: SectionData; locale: Locale; services: Service[]; index: string }) {
  const dict = getDictionary(locale);
  return (
    <section className="section-y bg-white">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+40px)]">
            <SectionHeading eyebrow={t(d, "eyebrow", locale)} index={index} title={t(d, "title", locale)} description={t(d, "description", locale)} />
            <div className="mt-10" data-reveal>
              <ButtonLink href={`/${locale}/services`} variant="primary">{dict.common.viewAll}</ButtonLink>
            </div>
          </div>
        </div>
        <ol className="border-t border-line lg:col-span-8">
          {services.slice(0, 6).map((s, i) => (
            <li key={s.id} data-reveal style={{ ["--reveal-delay" as string]: `${i * 50}ms` }}>
              <Link href={`/${locale}/services#${s.slug}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-6 border-b border-line py-8 transition-colors hover:bg-paper md:gap-10 md:px-6">
                <span className="font-display-latin w-12 text-3xl font-black text-navy-200 transition-colors group-hover:text-leaf-500 md:text-4xl">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-xl font-bold text-navy-900 md:text-2xl">{pick(s, "title", locale)}</h3>
                  <p className="mt-2 max-w-xl text-muted">{pick(s, "summary", locale)}</p>
                </div>
                <span className="relative hidden h-20 w-28 overflow-hidden md:block">
                  <Media src={s.image_url} alt="" art={artFor(s.icon)} reveal={false} className="absolute inset-0 scale-90 opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100" sizes="112px" />
                  <ArrowUpRight className="absolute inset-0 m-auto h-6 w-6 text-navy-900 transition-opacity group-hover:opacity-0 rtl:-scale-x-100" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- MAINTENANCE */
function Maintenance({ d, locale, index }: { d: SectionData; locale: Locale; index: string }) {
  const points = arr(d.points);
  const steps = locale === "ar" ? ["تشخيص دقيق", "تنفيذ احترافي", "اختبار قبل التسليم"] : ["Precise diagnosis", "Professional execution", "Tested before delivery"];
  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      <div className="grid lg:grid-cols-2">
        <div className="relative min-h-[420px] lg:min-h-[760px]">
          <Media src={d.image as string} alt={t(d, "title", locale)} art="workshop" className="absolute inset-0" sizes="(min-width:1024px) 50vw, 100vw" />
          <div className="absolute inset-x-0 bottom-0 grid grid-cols-3 bg-navy-950/85 backdrop-blur">
            {steps.map((s, i) => (
              <div key={s} className={cn("p-5 md:p-6", i > 0 && "border-s border-white/10")}>
                <span className="font-display-latin text-xs text-leaf">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-1 text-sm font-semibold md:text-base">{s}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative flex items-center">
          <div className="absolute inset-0 bg-grid opacity-70" aria-hidden="true" />
          <div className="relative w-full max-w-[660px] px-[clamp(1.25rem,5vw,4.5rem)] py-20">
            <SectionHeading tone="dark" eyebrow={t(d, "eyebrow", locale)} index={index} title={t(d, "title", locale)} />
            <p className="mt-7 text-lg leading-relaxed text-navy-200" data-reveal>{t(d, "body", locale)}</p>
            <ul className="mt-10 grid gap-px bg-white/10 sm:grid-cols-2">
              {points.map((p, i) => (
                <li key={i} className={cn("flex items-center gap-3 bg-navy-950 p-5", points.length % 2 === 1 && i === points.length - 1 && "sm:col-span-2")} data-reveal style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}>
                  <Leaf className="h-3.5 w-3" />
                  <span className="font-medium">{t(p, "title", locale)}</span>
                </li>
              ))}
            </ul>
            {t(d, "cta_label", locale) && (
              <div className="mt-12" data-reveal>
                <ButtonLink href={href(locale, d.cta_href, "/maintenance")} variant="leaf">{t(d, "cta_label", locale)}</ButtonLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- WHY */
function Why({ d, locale, index }: { d: SectionData; locale: Locale; index: string }) {
  const items = arr(d.items);
  return (
    <section className="section-y bg-white">
      <div className="container-x">
        <SectionHeading eyebrow={t(d, "eyebrow", locale)} index={index} title={t(d, "title", locale)} />
        <ul className="mt-16 grid border-s border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <li key={i} className="group relative min-h-[200px] border-e border-b border-line p-8 transition-colors duration-300 hover:bg-navy-900" data-reveal style={{ ["--reveal-delay" as string]: `${(i % 4) * 70}ms` }}>
              <div className="flex items-center justify-between">
                <span className="font-display-latin text-sm text-muted group-hover:text-navy-300">{String(i + 1).padStart(2, "0")}</span>
                <Leaf className="h-4 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <h3 className="mt-12 text-xl leading-snug font-bold text-navy-900 transition-colors group-hover:text-white">{t(it, "title", locale)}</h3>
              {t(it, "description", locale) && <p className="mt-3 text-sm text-muted group-hover:text-navy-200">{t(it, "description", locale)}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- PROJECTS */
function Projects({ d, locale, projects, index }: { d: SectionData; locale: Locale; projects: Project[]; index: string }) {
  const dict = getDictionary(locale);
  return (
    <section className="section-y bg-paper">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading eyebrow={t(d, "eyebrow", locale)} index={index} title={t(d, "title", locale)} description={t(d, "description", locale)} />
          <ButtonLink href={`/${locale}/projects`} variant="ghost" className="shrink-0">{dict.common.viewAll}</ButtonLink>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {projects.slice(0, 6).map((p, i) => (
            <div key={p.id} className={cn(i === 0 && projects.length > 2 && "md:col-span-2 md:row-span-2")}>
              <ProjectCard p={p} locale={locale} index={i} tall={i === 0 && projects.length > 2} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

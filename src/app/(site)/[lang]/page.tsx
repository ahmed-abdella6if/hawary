import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, ShieldCheck, Wrench, BadgeCheck, Truck, Package, Headset, Settings } from "lucide-react";
import { isLocale, pick, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getBrands, getCategories, getContactInfo, getPageContent, getProducts, getProjects, getServices } from "@/lib/data";
import type { Brand, Category, Product, Project, SectionData, Service } from "@/lib/types";
import { ButtonLink, Media, SectionHeading, cn } from "@/components/ui/primitives";
import { CategoryCard, ProductCard, ProjectCard } from "@/components/site/cards";
import { CtaBand, href } from "@/components/site/blocks";
import { HeroSlides } from "@/components/site/HeroSlides";
import { artFor } from "@/components/art/TechArt";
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
    getProducts({ limit: 4 }),
    getProjects({ limit: 6 }),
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
        return null; // shown as the stats row inside the hero
      case "home.intro":
        return <Intro key={key} d={d} locale={locale} index={idx()} />;
      case "home.brands":
        return brands.length ? <Brands key={key} d={d} locale={locale} brands={brands} categories={categories} index={idx()} /> : null;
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
      <Hero d={content["home.hero"]} trust={content["home.trust"]} brands={brands} locale={locale} />
      {ordered.map(([k, d]) => render(k, d))}
    </>
  );
}

/* ------------------------------------------------------------------ HERO */
/** "Lead | rest" (or "Lead.. rest") — the lead part is shown in gold on its own line. */
function splitTitle(title: string): [string, string] {
  const bar = title.indexOf("|");
  if (bar > 0) return [title.slice(0, bar).trim(), title.slice(bar + 1).trim()];
  const dots = title.indexOf("..");
  if (dots > 0) return [title.slice(0, dots + 2).trim(), title.slice(dots + 2).trim()];
  return ["", title];
}

const TRUST_ICONS = [Award, BadgeCheck, Wrench, ShieldCheck];

function Hero({ d, trust, brands, locale }: { d: SectionData; trust?: SectionData; brands: Brand[]; locale: Locale }) {
  const images = arr<string>(d.images).filter(Boolean);
  const hasPhoto = images.length > 0;
  const title = t(d, "title", locale);
  const [lead, rest] = splitTitle(title);
  const stats = trust && trust.__visible !== false ? arr(trust.items) : [];
  const eyebrow = t(d, "eyebrow", locale);
  return (
    <section className="relative isolate flex min-h-[calc(100svh-var(--header-h))] flex-col items-center justify-center overflow-hidden bg-navy-950 pt-16 pb-28 text-center text-white">
      {hasPhoto ? (
        <>
          <HeroSlides images={images} alt={title} />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(7_30_52/0.62)_0%,rgb(7_30_52/0.48)_50%,rgb(7_30_52/0.8)_100%)]" aria-hidden="true" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgb(30_144_255/0.28),transparent_60%),linear-gradient(160deg,#071e34_0%,#0b3d6b_100%)]" aria-hidden="true" />
          <div className="absolute inset-0 bg-grid opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden="true" />
        </>
      )}

      <div className="container-x relative flex flex-col items-center">
        {eyebrow && (
          <p className="inline-flex animate-rise items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-1.5 text-[0.82rem] font-bold text-[#90d0ff] backdrop-blur">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-6 animate-rise text-[clamp(2.2rem,6vw,4.3rem)] leading-[1.25] font-black [animation-delay:100ms]">
          {lead && <span className="block text-gold">{lead}</span>}
          {rest}
        </h1>
        <p className="mt-5 max-w-[620px] animate-rise text-[clamp(0.95rem,1.6vw,1.1rem)] leading-[1.9] text-navy-300 [animation-delay:200ms]">{t(d, "description", locale)}</p>

        {/* Turns any logo white and its light areas transparent, so it reads on navy without a box. */}
        <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
          <filter id="logo-on-dark" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.32 -1.07 -0.11 1.5 0" />
          </filter>
        </svg>
        {brands.length > 0 && (
          <ul className="mt-8 flex animate-rise flex-wrap items-center justify-center gap-x-6 gap-y-2 [animation-delay:250ms]" aria-label={getDictionary(locale).common.brandsTitle}>
            {brands.slice(0, 6).map((b) => (
              <li key={b.id}>
                <Link
                  href={`/${locale}/brands/${b.slug}`}
                  className="flex h-14 items-center justify-center px-3 opacity-90 transition-[transform,opacity] duration-300 hover:-translate-y-[3px] hover:opacity-100"
                >
                  {b.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.logo_url} alt={b.name} className="h-9 w-auto max-w-[140px] object-contain" style={{ filter: "url(#logo-on-dark)" }} />
                  ) : (
                    <span className="font-display-latin text-[1.35rem] font-black tracking-[0.04em] text-white">{b.name}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 flex animate-rise flex-col gap-3.5 [animation-delay:300ms] sm:flex-row">
          <ButtonLink href={href(locale, d.primary_href, "/products")} variant="leaf" icon={false}>{t(d, "primary_label", locale)}</ButtonLink>
          <ButtonLink href={href(locale, d.secondary_href, "/contact")} variant="outline-light" icon={false}>{t(d, "secondary_label", locale)}</ButtonLink>
        </div>

        {stats.length > 0 && (
          <ul className="mt-14 grid animate-rise grid-cols-2 gap-x-10 gap-y-7 [animation-delay:400ms] sm:flex sm:flex-wrap sm:justify-center sm:gap-x-12">
            {stats.map((it, i) => {
              const Icon = TRUST_ICONS[i % 4];
              const value = (it.value as string) || "";
              return (
                <li key={i} className="flex flex-col items-center">
                  {value ? (
                    <span className="font-display-latin text-[2.1rem] leading-none font-black text-gold">{value}</span>
                  ) : (
                    <Icon className="h-[2.1rem] w-[2.1rem] text-gold" strokeWidth={1.8} aria-hidden="true" />
                  )}
                  <span className="mt-1.5 max-w-[11rem] text-[0.8rem] text-navy-300">{t(it, "title", locale)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <svg className="absolute inset-x-0 -bottom-px h-[55px] w-full" viewBox="0 0 1200 55" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,25 C400,60 800,-10 1200,25 L1200,55 L0,55 Z" fill="#fff" />
      </svg>
    </section>
  );
}

/* ----------------------------------------------------------------- INTRO */
function Intro({ d, locale, index }: { d: SectionData; locale: Locale; index: string }) {
  const years = new Date().getFullYear() - 1989;
  return (
    <section className="section-y bg-white">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="relative pb-6 sm:pb-8">
          <Media
            src={d.image as string}
            alt={t(d, "title", locale)}
            art="workshop"
            className="aspect-[4/3] cut-corner shadow-[0_20px_50px_-20px_rgb(7_30_52/0.45)]"
          />
          <div className="absolute end-4 bottom-0 rounded-[16px] bg-navy-900 px-6 py-5 text-white shadow-[0_16px_40px_-12px_rgb(7_30_52/0.55)] ring-4 ring-white sm:end-6" data-reveal>
            <p className="font-display-latin text-5xl leading-none font-black text-gold">{years}</p>
            <p className="mt-2 text-sm text-navy-200">{getDictionary(locale).common.years}</p>
          </div>
        </div>
        <div>
          <SectionHeading eyebrow={t(d, "eyebrow", locale)} index={index} title={t(d, "title", locale)} />
          <p className="mt-6 text-[1.05rem] leading-[1.95] text-navy-800" data-reveal>{t(d, "body", locale)}</p>
          <div className="mt-8 grid grid-cols-3 gap-3" data-reveal>
            {[
              ["1989", locale === "ar" ? "سنة التأسيس" : "Founded"],
              ["02", locale === "ar" ? "علامات معتمدة" : "Authorized brands"],
              ["360°", locale === "ar" ? "توريد • تركيب • صيانة" : "Supply • Install • Service"],
            ].map(([v, l], i) => (
              <div key={i} className="rounded-[14px] bg-paper px-3 py-5 text-center">
                <p className="font-display-latin text-2xl font-black text-navy-900 sm:text-3xl">{v}</p>
                <p className="mt-1 text-xs text-muted sm:text-sm">{l}</p>
              </div>
            ))}
          </div>
          {t(d, "cta_label", locale) && (
            <div className="mt-8" data-reveal>
              <ButtonLink href={href(locale, d.cta_href, "/about")} variant="ghost">{t(d, "cta_label", locale)}</ButtonLink>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- BRANDS */
function Brands({ d, locale, brands, categories }: { d: SectionData; locale: Locale; brands: Brand[]; categories: Category[]; index: string }) {
  const dict = getDictionary(locale);
  return (
    <section className="section-y bg-paper" id="brands">
      <div className="container-x">
        <SectionHeading align="center" eyebrow={t(d, "eyebrow", locale)} title={t(d, "title", locale)} description={t(d, "description", locale)} />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(260px,1fr))]">
          {brands.map((b, i) => (
            <Link
              key={b.id}
              href={`/${locale}/brands/${b.slug}`}
              className="card card-hover group flex flex-col overflow-hidden text-start"
              data-reveal
              style={{ ["--reveal-delay" as string]: `${(i % 4) * 80}ms` }}
            >
              <div className="flex flex-col items-center gap-3 px-6 pt-7 pb-6">
                <div className="flex h-28 w-full items-center justify-center">
                  {b.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.logo_url} alt={`${b.name} logo`} className="max-h-28 w-full max-w-[240px] object-contain transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  ) : (
                    <span className="font-display-latin text-[2.4rem] leading-none font-black tracking-tight text-navy-900">{b.name}</span>
                  )}
                </div>
                {b.is_authorized && (
                  <span className="flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-3 py-1 text-[0.72rem] font-extrabold text-[#92400e]">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> {dict.common.authorizedDistributor}
                  </span>
                )}
              </div>
              <div className="h-0.5 bg-navy-50" />
              <div className="flex flex-1 flex-col px-6 py-5">
                {pick(b, "description", locale) && <p className="line-clamp-3 text-[0.85rem] leading-[1.75] text-muted">{pick(b, "description", locale)}</p>}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-[0.72rem] font-bold text-sky-ink">{dict.common.sparePartsAvailable}</span>
                  {categories.filter((c) => b.category_ids?.includes(c.id)).map((c) => (
                    <span key={c.id} className="rounded-full border border-navy-100 px-2.5 py-0.5 text-[0.72rem] font-bold text-navy-700">{pick(c, "name", locale)}</span>
                  ))}
                </div>
                <span className="mt-auto flex items-center justify-between pt-4 text-[0.85rem] font-extrabold text-sky-ink">
                  {locale === "ar" ? "عرض التفاصيل" : "View details"}
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1 ltr:rotate-180 ltr:group-hover:translate-x-1" aria-hidden="true" />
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
    <section className="section-y bg-white">
      <div className="container-x">
        <SectionHeading align="center" eyebrow={t(d, "eyebrow", locale)} index={index} title={t(d, "title", locale)} description={t(d, "description", locale)} />
        {categories.length > 0 && (
          <div className="mt-12 grid auto-rows-[250px] gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c, i) => (
              <CategoryCard key={c.id} c={c} locale={locale} index={i} large={i === 0} placeholder={placeholder} />
            ))}
          </div>
        )}
        {featured.length > 0 && (
          <div className="mt-20">
            <h3 className="text-center text-xl font-extrabold text-navy-900">{locale === "ar" ? "أحدث المنتجات" : "Latest products"}</h3>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.slice(0, 4).map((p, i) => (
                <ProductCard key={p.id} p={p} locale={locale} index={i} />
              ))}
            </div>
          </div>
        )}
        <div className="mt-12 flex justify-center" data-reveal>
          <ButtonLink href={`/${locale}/products`} variant="leaf">{dict.common.viewAll}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- SERVICES */
function Services({ d, locale, services, index }: { d: SectionData; locale: Locale; services: Service[]; index: string }) {
  const dict = getDictionary(locale);
  return (
    <section className="section-y bg-paper">
      <div className="container-x">
        <SectionHeading align="center" eyebrow={t(d, "eyebrow", locale)} index={index} title={t(d, "title", locale)} description={t(d, "description", locale)} />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((s, i) => (
            <li key={s.id} data-reveal style={{ ["--reveal-delay" as string]: `${(i % 3) * 70}ms` }}>
              <Link href={`/${locale}/services#${s.slug}`} className="card card-hover group flex h-full flex-col overflow-hidden">
                <div className="relative aspect-[16/9]">
                  <Media src={s.image_url} alt="" art={artFor(s.icon)} reveal={false} className="absolute inset-0" imgClassName="transition-transform duration-700 group-hover:scale-105" sizes="(min-width:1024px) 33vw, 100vw" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-lg font-extrabold text-navy-900">{pick(s, "title", locale)}</h3>
                  <p className="mt-2 line-clamp-3 text-[0.9rem] leading-[1.8] text-muted">{pick(s, "summary", locale)}</p>
                  <span className="mt-auto flex items-center gap-2 pt-4 text-[0.85rem] font-extrabold text-sky-ink">
                    {locale === "ar" ? "اعرف المزيد" : "Learn more"}
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1 ltr:rotate-180 ltr:group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex justify-center" data-reveal>
          <ButtonLink href={`/${locale}/services`} variant="ghost">{dict.common.viewAll}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- MAINTENANCE */
function Maintenance({ d, locale, index }: { d: SectionData; locale: Locale; index: string }) {
  const points = arr(d.points);
  const steps = locale === "ar" ? ["استلام من موقعك", "صيانة بالمركز", "متابعة بعد أسبوعين"] : ["Collected from your site", "Repaired at our center", "Follow-up after 2 weeks"];
  return (
    <section className="section-y relative overflow-hidden bg-gradient-to-br from-navy-950 to-navy-900 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_10%,rgb(30_144_255/0.18),transparent_55%)]" aria-hidden="true" />
      <div className="container-x relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading tone="dark" eyebrow={t(d, "eyebrow", locale)} index={index} title={t(d, "title", locale)} />
          <p className="mt-6 text-[1.05rem] leading-[1.9] text-navy-200" data-reveal>{t(d, "body", locale)}</p>
          {points.length > 0 && (
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {points.map((p, i) => (
                <li key={i} className={cn("glass flex items-center gap-3 p-4", points.length % 2 === 1 && i === points.length - 1 && "sm:col-span-2")} data-reveal style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}>
                  <BadgeCheck className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                  <span className="font-semibold">{t(p, "title", locale)}</span>
                </li>
              ))}
            </ul>
          )}
          {t(d, "cta_label", locale) && (
            <div className="mt-9" data-reveal>
              <ButtonLink href={href(locale, d.cta_href, "/maintenance#request")} variant="leaf">{t(d, "cta_label", locale)}</ButtonLink>
            </div>
          )}
        </div>

        <div className="relative overflow-hidden rounded-[18px] border border-white/10 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]" data-reveal>
          <Media src={d.image as string} alt={t(d, "title", locale)} art="field" reveal={false} className="aspect-[4/3]" sizes="(min-width:1024px) 50vw, 100vw" />
          <div className="btn-gold absolute top-4 start-4 rounded-[14px] px-4 py-3 text-white">
            <p className="font-display-latin text-3xl leading-none font-black">4</p>
            <p className="mt-1 text-xs font-bold">{locale === "ar" ? "شهور ضمان على الصيانة" : "months maintenance warranty"}</p>
          </div>
          <ol className="grid grid-cols-3 border-t border-white/10 bg-navy-950">
            {steps.map((st, i) => (
              <li key={st} className={cn("px-4 py-4 sm:px-5", i > 0 && "border-s border-white/10")}>
                <span className="font-display-latin text-xs font-bold text-gold">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-1 text-[0.8rem] leading-snug font-semibold sm:text-sm">{st}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- WHY */
const WHY_ICONS = [Award, Package, Headset, Truck, Settings, ShieldCheck];
function Why({ d, locale, index }: { d: SectionData; locale: Locale; index: string }) {
  const items = arr(d.items);
  return (
    <section className="section-y bg-navy-900">
      <div className="container-x">
        <SectionHeading align="center" tone="dark" eyebrow={t(d, "eyebrow", locale)} index={index} title={t(d, "title", locale)} description={t(d, "description", locale)} />
        <ul className="mt-12 grid gap-4.5 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
          {items.map((it, i) => {
            const Icon = WHY_ICONS[i % WHY_ICONS.length];
            return (
              <li key={i} className="glass px-5 py-7 text-center transition-all duration-300 hover:-translate-y-[3px] hover:bg-white/[0.13]" data-reveal style={{ ["--reveal-delay" as string]: `${(i % 4) * 70}ms` }}>
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/15 text-gold">
                  <Icon className="h-7 w-7" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-[0.98rem] font-extrabold text-white">{t(it, "title", locale)}</h3>
                {t(it, "description", locale) && <p className="mt-2 text-[0.82rem] leading-[1.8] text-navy-300">{t(it, "description", locale)}</p>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- PROJECTS */
function Projects({ d, locale, projects, index }: { d: SectionData; locale: Locale; projects: Project[]; index: string }) {
  const dict = getDictionary(locale);
  return (
    <section className="section-y bg-white">
      <div className="container-x">
        <SectionHeading align="center" eyebrow={t(d, "eyebrow", locale)} index={index} title={t(d, "title", locale)} description={t(d, "description", locale)} />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {projects.slice(0, 6).map((p, i) => (
            <div key={p.id} className={cn(i === 0 && projects.length > 2 && "md:col-span-2 md:row-span-2")}>
              <ProjectCard p={p} locale={locale} index={i} tall={i === 0 && projects.length > 2} />
            </div>
          ))}
        </div>
        <div className="mt-12 flex justify-center" data-reveal>
          <ButtonLink href={`/${locale}/projects`} variant="ghost">{dict.common.viewAll}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

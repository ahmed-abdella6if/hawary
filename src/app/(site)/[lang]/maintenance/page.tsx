import { notFound } from "next/navigation";
import { isLocale, pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getContactInfo, getPageContent } from "@/lib/data";
import { LeadForm } from "@/components/forms/LeadForm";
import { Eyebrow, Leaf, Media, Prose, SectionHeading, cn } from "@/components/ui/primitives";
import { pageMetadata, JsonLd } from "@/lib/seo";
import { telLink, waLink } from "@/lib/phone";
import { SocialIcon } from "@/components/site/SocialIcons";
import { SITE_URL } from "@/lib/supabase/env";

export const revalidate = 300;
type R = Record<string, unknown>;
const arr = (v: unknown) => (Array.isArray(v) ? (v as R[]) : []);

export async function generateMetadata({ params }: PageProps<"/[lang]/maintenance">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = (await getPageContent("maintenance"))["maintenance.hero"];
  return pageMetadata({
    locale: lang,
    path: "/maintenance",
    title: lang === "ar" ? "مركز صيانة الطلمبات والمواتير" : "Pump & Motor Maintenance Center",
    description: lang === "ar" ? "مركز الهواري لصيانة الطلمبات وصيانة المواتير: فحص وتشخيص الأعطال، إصلاح ميكانيكي وكهربائي، واختبار المعدات قبل التسليم." : "AL HAWARY's pump and motor maintenance center: fault diagnosis, mechanical and electrical repair, and equipment testing before delivery.",
    image: arr(d.images)[0] as unknown as string,
  });
}

export default async function MaintenancePage({ params }: PageProps<"/[lang]/maintenance">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [c, contact] = await Promise.all([getPageContent("maintenance"), getContactInfo()]);
  const hero = c["maintenance.hero"], services = c["maintenance.services"], process = c["maintenance.process"], gallery = c["maintenance.gallery"], cta = c["maintenance.cta"];
  const heroImages = arr(hero.images) as unknown as string[];
  const galleryItems = arr(gallery.items).filter((g) => g.image);
  const wa = waLink(contact.whatsapp);
  const bodyParas = pick(hero, "body", lang).split(/\n{2,}/);

  const ld = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: lang === "ar" ? "صيانة الطلمبات والمواتير" : "Pump and motor maintenance",
    provider: { "@type": "Organization", name: "AL HAWARY", url: `${SITE_URL}/${lang}` },
    description: bodyParas[0],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={JsonLd({ data: ld })} />
      {/* Immersive hero */}
      <section className="relative isolate overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 lg:start-[42%]">
          <Media src={heroImages[0]} alt={pick(hero, "title", lang)} art="workshop" priority reveal={false} className="absolute inset-0" sizes="(min-width:1024px) 58vw, 100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/60 to-navy-950/10 lg:bg-gradient-to-l lg:from-transparent lg:via-navy-950/30 lg:to-navy-950 ltr:lg:bg-gradient-to-r" />
        </div>
        <div className="container-x relative flex min-h-[78svh] items-end py-20 lg:items-center">
          <div className="max-w-2xl">
            <Eyebrow tone="dark">{pick(hero, "eyebrow", lang)}</Eyebrow>
            <h1 className="mt-7 animate-rise text-[clamp(2.2rem,5vw,4.4rem)] leading-[1.12] font-bold">{pick(hero, "title", lang)}</h1>
            <p className="mt-7 animate-rise text-lg leading-relaxed text-navy-200 [animation-delay:120ms]">{bodyParas[0]}</p>
            <div className="mt-10 flex animate-rise flex-col gap-3 [animation-delay:220ms] sm:flex-row">
              <a href="#request" className="inline-flex h-13 items-center justify-center bg-leaf px-7 font-semibold text-navy-950 hover:bg-leaf-300">{pick(cta, "cta_label", lang)}</a>
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex h-13 items-center justify-center gap-2 border border-white/30 px-6 font-semibold hover:border-leaf hover:text-leaf">
                  <SocialIcon name="whatsapp" className="h-4 w-4" /> {dict.common.whatsapp}
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="relative border-t border-white/10 bg-navy-950/90 backdrop-blur">
          <ol className="container-x grid grid-cols-2 md:grid-cols-5">
            {arr(process.items).map((s, i) => (
              <li key={i} className={cn("py-6 pe-4", i > 0 && "md:border-s md:border-white/10 md:ps-6")}>
                <span className="font-display-latin text-xs text-leaf">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-1 font-semibold">{pick(s, "title", lang)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* About the center */}
      <section className="section-y bg-white">
        <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-6">
            <SectionHeading eyebrow={dict.nav.maintenance} title={lang === "ar" ? "دقة في التشخيص.. وجودة في الإصلاح" : "Accurate diagnosis. Quality repair."} />
            <Prose text={pick(hero, "body", lang)} className="mt-8 text-lg text-navy-800" />
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <Media src={heroImages[1]} alt={pick(hero, "title", lang)} art="pump" className="col-span-2 aspect-[16/10] cut-corner" />
            <Media src={heroImages[2]} alt={pick(hero, "title", lang)} art="motor" className="aspect-square" />
            <div className="flex aspect-square flex-col justify-between bg-navy-900 p-6 text-white" data-reveal>
              <Leaf className="h-6 w-5" />
              <p className="text-lg leading-snug font-semibold">{lang === "ar" ? "اختبار المعدات قبل التسليم" : "Equipment tested before delivery"}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Services grid */}
      <section className="section-y relative overflow-hidden bg-navy-900 text-white">
        <div className="absolute inset-0 bg-grid" aria-hidden="true" />
        <div className="container-x relative">
          <SectionHeading tone="dark" eyebrow={dict.nav.services} title={pick(services, "title", lang)} />
          <ul className="mt-14 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-5">
            {arr(services.items).map((s, i) => (
              <li key={i} className="group flex min-h-[230px] flex-col bg-navy-900 p-7 transition-colors hover:bg-navy-800" data-reveal style={{ ["--reveal-delay" as string]: `${(i % 5) * 60}ms` }}>
                <span className="font-display-latin text-sm text-navy-300 group-hover:text-leaf">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-auto pt-10 text-lg leading-snug font-bold">{pick(s, "title", lang)}</h3>
                <p className="mt-2 text-sm text-navy-200">{pick(s, "description", lang)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Process */}
      <section className="section-y bg-white">
        <div className="container-x">
          <SectionHeading eyebrow={lang === "ar" ? "مراحل العمل" : "Process"} title={pick(process, "title", lang)} />
          <ol className="mt-14 grid gap-8 md:grid-cols-5 md:gap-0">
            {arr(process.items).map((s, i, all) => (
              <li key={i} className="relative md:pe-6" data-reveal style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
                <div className="flex items-center gap-4">
                  <span className="font-display-latin flex h-14 w-14 shrink-0 items-center justify-center bg-navy-900 text-lg font-black text-leaf">{String(i + 1).padStart(2, "0")}</span>
                  {i < all.length - 1 && <span className="hidden h-px flex-1 bg-gradient-to-l from-transparent to-navy-200 md:block ltr:bg-gradient-to-r" aria-hidden="true" />}
                </div>
                <h3 className="mt-6 text-lg font-bold text-navy-900">{pick(s, "title", lang)}</h3>
                <p className="mt-2 text-muted">{pick(s, "description", lang)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Gallery */}
      {galleryItems.length > 0 && (
        <section className="section-y bg-paper">
          <div className="container-x">
            <SectionHeading eyebrow={dict.common.gallery} title={pick(gallery, "title", lang)} />
            <div className="mt-12 grid auto-rows-[240px] gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {galleryItems.map((g, i) => (
                <figure key={i} className={cn("group relative overflow-hidden", i % 5 === 0 && "sm:col-span-2 sm:row-span-2")}>
                  <Media src={g.image as string} alt={pick(g, "caption", lang) || pick(gallery, "title", lang)} className="absolute inset-0" imgClassName="transition-transform duration-700 group-hover:scale-105" sizes="(min-width:1024px) 50vw, 100vw" />
                  {pick(g, "caption", lang) && <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 to-transparent p-4 pt-10 text-sm text-white">{pick(g, "caption", lang)}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Request */}
      <section id="request" className="section-y relative overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 bg-grid opacity-70" aria-hidden="true" />
        <div className="container-x relative grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Leaf className="h-7 w-5" />
            <h2 className="mt-6 text-[clamp(1.9rem,3.4vw,2.8rem)] leading-tight font-bold">{pick(cta, "title", lang)}</h2>
            <p className="mt-5 text-lg text-navy-200">{pick(cta, "description", lang)}</p>
            {contact.phones[0] && (
              <a href={telLink(contact.phones[0])} className="font-display-latin mt-10 inline-block text-3xl font-bold text-leaf" dir="ltr">{contact.phones[0]}</a>
            )}
          </div>
          <div className="bg-navy-900 p-6 sm:p-10 lg:col-span-7">
            <LeadForm type="maintenance" locale={lang} t={dict.forms} tone="dark" />
          </div>
        </div>
      </section>
    </>
  );
}

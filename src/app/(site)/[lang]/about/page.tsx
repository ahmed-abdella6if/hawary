import { notFound } from "next/navigation";
import { isLocale, pick, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getContactInfo, getPageContent } from "@/lib/data";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { Eyebrow, Leaf, Media, Prose, SectionHeading, cn } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/seo";
import { waLink } from "@/lib/phone";
import type { SectionData } from "@/lib/types";

export const revalidate = 300;
type R = Record<string, unknown>;
const arr = (v: unknown) => (Array.isArray(v) ? (v as R[]) : []);

export async function generateMetadata({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = (await getPageContent("about"))["about.hero"];
  return pageMetadata({ locale: lang, path: "/about", title: getDictionary(lang).nav.about, description: pick(d, "description", lang), image: d.image as string });
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [c, contact] = await Promise.all([getPageContent("about"), getContactInfo()]);
  const hero = c["about.hero"], history = c["about.history"], vm = c["about.vision_mission"], values = c["about.values"], timeline = c["about.timeline"];
  const show = (s: SectionData) => s.__visible !== false;
  const historyImages = arr(history.images) as unknown as string[];

  return (
    <>
      <PageHero locale={lang} eyebrow={pick(hero, "eyebrow", lang)} title={pick(hero, "title", lang)} description={pick(hero, "description", lang)} image={hero.image as string} art="contracting" crumbs={[{ label: dict.nav.about }]} />

      {show(history) && (
        <section className="section-y bg-white">
          <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-20">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-[calc(var(--header-h)+40px)]">
                <p className="font-display-latin text-[clamp(6rem,14vw,11rem)] leading-[0.85] font-black text-navy-900" data-reveal>1989</p>
                <div className="mt-8 h-1 w-24 bg-leaf" />
                <h2 className="mt-8 text-[clamp(1.9rem,3.4vw,2.8rem)] leading-tight font-bold text-navy-900" data-reveal>{pick(history, "title", lang)}</h2>
              </div>
            </div>
            <div className="lg:col-span-7">
              <Prose text={pick(history, "body", lang)} className="text-lg text-navy-800 [&>p:first-child]:text-xl [&>p:first-child]:font-medium [&>p:first-child]:text-navy-900" />
              <div className="mt-12 grid gap-4 sm:grid-cols-2">
                <Media src={historyImages[0]} alt={pick(history, "title", lang)} art="supply" className="aspect-[4/3] sm:col-span-2 cut-corner" />
                {historyImages.slice(1, 3).map((src, i) => (
                  <Media key={i} src={src} alt={pick(history, "title", lang)} className="aspect-[4/3]" />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {show(vm) && (
        <section className="relative overflow-hidden bg-navy-900 text-white">
          <div className="absolute inset-0 bg-grid" aria-hidden="true" />
          <div className="container-x relative grid md:grid-cols-2">
            {([
              ["vision", lang === "ar" ? "رؤيتنا" : "Our vision"],
              ["mission", lang === "ar" ? "رسالتنا" : "Our mission"],
            ] as const).map(([k, label], i) => (
              <div key={k} className={cn("py-20 md:py-28", i === 0 ? "md:pe-14" : "border-t border-white/10 md:border-t-0 md:border-s md:ps-14")} data-reveal>
                <Eyebrow tone="dark" index={`0${i + 1}`}>{label}</Eyebrow>
                <p className="mt-8 text-[clamp(1.35rem,2.2vw,1.85rem)] leading-[1.7] font-medium">{pick(vm, k, lang)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {show(values) && (
        <section className="section-y bg-paper">
          <div className="container-x">
            <SectionHeading eyebrow={lang === "ar" ? "ما يميزنا" : "What drives us"} title={pick(values, "title", lang)} />
            <ul className="mt-14 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
              {arr(values.items).map((v, i) => (
                <li key={i} className="group bg-white p-9 transition-colors hover:bg-navy-900" data-reveal style={{ ["--reveal-delay" as string]: `${(i % 3) * 70}ms` }}>
                  <span className="font-display-latin text-sm text-leaf-ink group-hover:text-leaf">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-6 text-xl font-bold text-navy-900 group-hover:text-white">{pick(v, "title", lang)}</h3>
                  <p className="mt-3 text-muted group-hover:text-navy-200">{pick(v, "description", lang)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {show(timeline) && <Timeline d={timeline} locale={lang} />}

      <CtaBand locale={lang} title={dict.brand.tagline} description={dict.footer.about} ctaLabel={dict.common.contactUs} ctaHref="/contact" phone={contact.phones[0]} whatsapp={waLink(contact.whatsapp)} />
    </>
  );
}

function Timeline({ d, locale }: { d: SectionData; locale: Locale }) {
  const items = arr(d.items);
  return (
    <section className="section-y bg-white">
      <div className="container-x">
        <SectionHeading eyebrow={locale === "ar" ? "الخط الزمني" : "Timeline"} title={pick(d, "title", locale)} description={pick(d, "description", locale)} />
        <ol className="relative mt-16 grid gap-0 lg:grid-cols-5">
          <span className="absolute inset-x-0 top-[22px] hidden h-px bg-line lg:block" aria-hidden="true" />
          {items.map((it, i) => {
            const year = (it.year as string) || "";
            return (
              <li key={i} className="relative border-s border-line ps-8 pb-12 lg:border-s-0 lg:ps-0 lg:pe-8" data-reveal style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
                <span className={cn("absolute -start-[7px] top-4 h-3.5 w-3.5 lg:static lg:mb-6 lg:block", i === 0 || i === items.length - 1 ? "bg-leaf" : "border-2 border-navy-900 bg-white")} style={{ marginTop: 15 }} aria-hidden="true" />
                <p className="font-display-latin text-3xl font-black text-navy-900">{year || <Leaf className="h-6 w-5" />}</p>
                <h3 className="mt-3 text-lg font-bold text-navy-900">{pick(it, "title", locale)}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{pick(it, "description", locale)}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, lines, pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getContactInfo, getPageContent, getServices } from "@/lib/data";
import { CtaBand, PageHero, href } from "@/components/site/blocks";
import { ButtonLink, EmptyState, Leaf, Media, cn } from "@/components/ui/primitives";
import { artFor } from "@/components/art/TechArt";
import { pageMetadata } from "@/lib/seo";
import { waLink } from "@/lib/phone";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = (await getPageContent("services"))["services.hero"];
  return pageMetadata({ locale: lang, path: "/services", title: getDictionary(lang).nav.services, description: pick(d, "description", lang), image: d.image as string });
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [c, services, contact] = await Promise.all([getPageContent("services"), getServices(), getContactInfo()]);
  const d = c["services.hero"];

  return (
    <>
      <PageHero locale={lang} eyebrow={pick(d, "eyebrow", lang)} title={pick(d, "title", lang)} description={pick(d, "description", lang)} image={d.image as string} art="supply" crumbs={[{ label: dict.nav.services }]} />

      {/* jump index */}
      {services.length > 0 && (
        <nav aria-label={dict.nav.services} className="sticky top-[var(--header-h)] z-30 border-b border-line bg-white/95 backdrop-blur">
          <ul className="container-x scroll-thin flex gap-1 overflow-x-auto py-3">
            {services.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.slug}`} className="flex items-center gap-2 px-4 py-2 text-sm font-medium whitespace-nowrap text-navy-800 hover:bg-paper">
                  <span className="font-display-latin text-xs text-leaf-ink">{String(i + 1).padStart(2, "0")}</span>
                  {pick(s, "title", lang)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="bg-white">
        {services.length === 0 && (
          <div className="container-x section-y">
            <EmptyState title={dict.common.empty} />
          </div>
        )}
        {services.map((s, i) => {
          const pts = lines(pick(s, "details", lang));
          const flip = i % 2 === 1;
          return (
            <section key={s.id} id={s.slug} className={cn("scroll-mt-40 py-16 md:py-24", i % 2 === 1 && "bg-paper")}>
              <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-20">
                <div className={cn("relative lg:col-span-6", flip && "lg:order-2")}>
                  <Media src={s.image_url} alt={pick(s, "title", lang)} art={artFor(s.icon)} className={cn("aspect-[4/3]", flip ? "cut-corner-start" : "cut-corner")} />
                  <span className="font-display-latin absolute -top-6 start-6 text-[5.5rem] leading-none font-black text-navy-900/10 select-none" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="lg:col-span-6" data-reveal>
                  <p className="font-display-latin text-sm font-bold text-leaf-ink">{String(i + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}</p>
                  <h2 className="mt-4 text-[clamp(1.8rem,3vw,2.6rem)] leading-tight font-bold text-navy-900">{pick(s, "title", lang)}</h2>
                  <p className="mt-5 text-lg leading-relaxed text-navy-800">{pick(s, "summary", lang)}</p>
                  {pts.length > 0 && (
                    <ul className="mt-8 divide-y divide-line border-y border-line">
                      {pts.map((p, j) => (
                        <li key={j} className="flex items-center gap-4 py-4 font-medium text-navy-900">
                          <Leaf className="h-3.5 w-3" /> {p}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-9">
                    <ButtonLink href={href(lang, s.cta_href, "/contact")} variant={i % 2 ? "primary" : "ghost"}>
                      {pick(s, "cta_label", lang) || dict.common.contactUs}
                    </ButtonLink>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <section className="border-t border-line bg-white">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div>
            <p className="text-sm text-leaf-ink">{dict.nav.warranty}</p>
            <p className="mt-1 text-2xl font-bold text-navy-900">{lang === "ar" ? "نلتزم معك.. حتى بعد التسليم" : "We stay committed, even after handover"}</p>
          </div>
          <Link href={`/${lang}/warranty`} className="font-semibold text-navy-900 underline underline-offset-8 hover:text-leaf-ink">{dict.common.learnMore}</Link>
        </div>
      </section>

      <CtaBand locale={lang} title={lang === "ar" ? "تبحث عن حلول موثوقة لمشروعك؟" : "Looking for reliable solutions for your project?"} description={dict.footer.about} ctaLabel={dict.common.contactUs} ctaHref="/contact" phone={contact.phones[0]} whatsapp={waLink(contact.whatsapp)} />
    </>
  );
}

import { notFound } from "next/navigation";
import { ShieldCheck, Wrench, Headset, MapPinned } from "lucide-react";
import { isLocale, lines, pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getContactInfo, getPageContent } from "@/lib/data";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { Leaf } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/seo";
import { waLink } from "@/lib/phone";

export const revalidate = 300;
const ICONS = [ShieldCheck, Wrench, Headset, MapPinned];
type R = Record<string, unknown>;

export async function generateMetadata({ params }: PageProps<"/[lang]/warranty">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = (await getPageContent("warranty"))["warranty.hero"];
  return pageMetadata({ locale: lang, path: "/warranty", title: getDictionary(lang).nav.warranty, description: pick(d, "description", lang) });
}

export default async function WarrantyPage({ params }: PageProps<"/[lang]/warranty">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const [c, contact] = await Promise.all([getPageContent("warranty"), getContactInfo()]);
  const hero = c["warranty.hero"], items = c["warranty.items"], cta = c["warranty.cta"];
  const list = Array.isArray(items.items) ? (items.items as R[]) : [];

  return (
    <>
      <PageHero locale={lang} eyebrow={pick(hero, "eyebrow", lang)} title={pick(hero, "title", lang)} description={pick(hero, "description", lang)} art="field" crumbs={[{ label: dict.nav.warranty }]} />
      <section className="section-y bg-white">
        <div className="container-x">
          <ol className="grid gap-px bg-line md:grid-cols-2">
            {list.map((it, i) => {
              const Icon = ICONS[i % ICONS.length];
              const pts = lines(pick(it, "details", lang));
              return (
                <li key={i} className="group relative flex flex-col bg-white p-9 md:p-12" data-reveal style={{ ["--reveal-delay" as string]: `${(i % 2) * 90}ms` }}>
                  <span className="absolute inset-y-0 start-0 w-[3px] origin-top scale-y-0 bg-leaf transition-transform duration-500 group-hover:scale-y-100" aria-hidden="true" />
                  <div className="flex items-start justify-between">
                    <span className="flex h-14 w-14 items-center justify-center bg-navy-900 text-leaf">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="font-display-latin text-5xl font-black text-navy-100">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h2 className="mt-10 text-2xl font-bold text-navy-900">{pick(it, "title", lang)}</h2>
                  <p className="mt-4 text-lg leading-relaxed text-navy-800">{pick(it, "description", lang)}</p>
                  {pts.length > 0 && (
                    <ul className="mt-6 grid gap-3">
                      {pts.map((p, j) => (
                        <li key={j} className="flex items-center gap-3 text-muted">
                          <Leaf className="h-3 w-2.5" /> {p}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>
      <CtaBand locale={lang} title={pick(cta, "title", lang)} description={pick(cta, "description", lang)} ctaLabel={pick(cta, "cta_label", lang)} ctaHref="/contact?form=maintenance" phone={contact.phones[0]} whatsapp={waLink(contact.whatsapp)} />
    </>
  );
}

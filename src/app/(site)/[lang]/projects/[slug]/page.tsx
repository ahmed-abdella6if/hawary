import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, MapPin, User } from "lucide-react";
import { isLocale, lines, pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getContactInfo, getProject, getProjects } from "@/lib/data";
import { CtaBand } from "@/components/site/blocks";
import { Gallery } from "@/components/site/Gallery";
import { ProjectCard } from "@/components/site/cards";
import { Eyebrow, Leaf, Media, Prose } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/seo";
import { waLink } from "@/lib/phone";

export const revalidate = 300;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/projects/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const p = await getProject(slug);
  if (!p) return {};
  return pageMetadata({ locale: lang, path: `/projects/${p.slug}`, title: pick(p, "title", lang), description: pick(p, "description", lang).slice(0, 160), image: p.cover_image_url || p.images?.[0] });
}

export default async function ProjectPage({ params }: PageProps<"/[lang]/projects/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const p = await getProject(slug);
  if (!p) notFound();
  const dict = getDictionary(lang);
  const [others, contact] = await Promise.all([getProjects({ limit: 4 }), getContactInfo()]);
  const title = pick(p, "title", lang);
  const images = [p.cover_image_url, ...(p.images ?? [])].filter((x, i, a): x is string => !!x && a.indexOf(x) === i);
  const equipment = lines(pick(p, "equipment", lang));
  const services = lines(pick(p, "services", lang));
  const facts = [
    { Icon: MapPin, label: dict.common.location, value: pick(p, "location", lang) },
    { Icon: User, label: dict.common.client, value: p.show_client ? p.client_name : null },
    { Icon: Calendar, label: dict.common.year, value: p.year ? String(p.year) : null },
  ].filter((f) => f.value);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy-950 text-white">
        <Media src={images[0]} alt={title} art="contracting" priority reveal={false} className="absolute inset-0 opacity-60" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/70 to-navy-950/20" />
        <div className="container-x relative flex min-h-[60svh] flex-col justify-end py-16">
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-navy-300">
            <Link href={`/${lang}`} className="hover:text-leaf">{dict.nav.home}</Link>
            <span className="mx-2">/</span>
            <Link href={`/${lang}/projects`} className="hover:text-leaf">{dict.nav.projects}</Link>
          </nav>
          {p.category && <p className="text-leaf">{pick(p.category, "name", lang)}</p>}
          <h1 className="mt-4 max-w-4xl text-[clamp(2.1rem,4.6vw,3.8rem)] leading-tight font-bold">{title}</h1>
          {facts.length > 0 && (
            <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-4 border-t border-white/15 pt-6">
              {facts.map(({ Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-leaf" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-navy-300">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <section className="section-y bg-white">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {images.length > 0 && <Gallery images={images} alt={title} />}
            {pick(p, "description", lang) && (
              <div className="mt-12">
                <Eyebrow>{dict.common.description}</Eyebrow>
                <Prose text={pick(p, "description", lang)} className="mt-6 text-lg text-navy-800" />
              </div>
            )}
          </div>
          <aside className="space-y-10 lg:col-span-5">
            {[
              [dict.common.equipment, equipment],
              [dict.common.servicesPerformed, services],
            ].map(([label, list]) =>
              (list as string[]).length ? (
                <div key={label as string} className="bg-paper p-8">
                  <h2 className="text-lg font-bold text-navy-900">{label as string}</h2>
                  <ul className="mt-5 divide-y divide-line">
                    {(list as string[]).map((x, i) => (
                      <li key={i} className="flex items-center gap-3 py-3 text-navy-800">
                        <Leaf className="h-3 w-2.5" /> {x}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null,
            )}
          </aside>
        </div>
      </section>

      {others.filter((o) => o.id !== p.id).length > 0 && (
        <section className="section-y bg-paper">
          <div className="container-x">
            <h2 className="flex items-center gap-3 text-2xl font-bold text-navy-900">
              <Leaf className="h-4 w-3" /> {lang === "ar" ? "مشروعات أخرى" : "More projects"}
            </h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {others.filter((o) => o.id !== p.id).slice(0, 3).map((o, i) => (
                <ProjectCard key={o.id} p={o} locale={lang} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand locale={lang} title={lang === "ar" ? "تبحث عن حلول موثوقة لمشروعك؟" : "Looking for reliable solutions for your project?"} ctaLabel={dict.common.contactUs} ctaHref="/contact" phone={contact.phones[0]} whatsapp={waLink(contact.whatsapp)} />
    </>
  );
}

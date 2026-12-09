import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, FileText } from "lucide-react";
import { isLocale, lines, pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getProduct, getProducts } from "@/lib/data";
import { Gallery } from "@/components/site/Gallery";
import { ProductCard } from "@/components/site/cards";
import { LeadForm } from "@/components/forms/LeadForm";
import { ButtonLink, Eyebrow, Leaf, Media, Prose } from "@/components/ui/primitives";
import { artForSlug } from "@/components/art/TechArt";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/supabase/env";

export const revalidate = 300;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/products/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const p = await getProduct(slug);
  if (!p) return {};
  return pageMetadata({ locale: lang, path: `/products/${p.slug}`, title: pick(p, "name", lang), description: pick(p, "summary", lang) || pick(p, "description", lang).slice(0, 160), image: p.images?.[0] });
}

export default async function ProductPage({ params }: PageProps<"/[lang]/products/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const p = await getProduct(slug);
  if (!p) notFound();
  const dict = getDictionary(lang);
  const name = pick(p, "name", lang);
  const related = (await getProducts({ categoryId: p.category_id ?? undefined, limit: 5 })).filter((x) => x.id !== p.id).slice(0, 4);
  const apps = lines(pick(p, "applications", lang));
  const specs = Array.isArray(p.specs) ? p.specs : [];
  const models = Array.isArray(p.models) ? p.models : [];

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: pick(p, "summary", lang) || pick(p, "description", lang),
    image: p.images,
    url: `${SITE_URL}/${lang}/products/${p.slug}`,
    ...(p.brand ? { brand: { "@type": "Brand", name: p.brand.name } } : {}),
    ...(p.category ? { category: pick(p.category, "name", lang) } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={JsonLd({ data: ld })} />
      <div className="border-b border-line bg-paper">
        <nav aria-label="Breadcrumb" className="container-x py-4 text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href={`/${lang}`} className="hover:text-navy-900">{dict.nav.home}</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href={`/${lang}/products`} className="hover:text-navy-900">{dict.nav.products}</Link></li>
            {p.category && (
              <>
                <li aria-hidden="true">/</li>
                <li><Link href={`/${lang}/products?category=${p.category.slug}`} className="hover:text-navy-900">{pick(p.category, "name", lang)}</Link></li>
              </>
            )}
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-navy-900">{name}</li>
          </ol>
        </nav>
      </div>

      <section className="bg-white py-14 md:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            {p.images?.length ? <Gallery images={p.images} alt={name} contain /> : <Media src={null} alt={name} art={artForSlug(p.category?.slug)} className="aspect-[4/3]" placeholderLabel={dict.common.placeholderNote} />}
          </div>
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center gap-3">
              {p.brand && (
                <Link href={`/${lang}/brands/${p.brand.slug}`} className="font-display-latin bg-navy-900 px-3 py-1.5 text-xs font-bold tracking-[0.15em] text-white hover:bg-navy-800">
                  {p.brand.name}
                </Link>
              )}
              {p.category && <span className="text-sm text-leaf-ink">{pick(p.category, "name", lang)}</span>}
            </div>
            <h1 className="mt-5 text-[clamp(1.9rem,3.4vw,2.8rem)] leading-tight font-bold text-navy-900">{name}</h1>
            {pick(p, "summary", lang) && <p className="mt-5 text-lg leading-relaxed text-navy-800">{pick(p, "summary", lang)}</p>}

            {specs.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 border-t border-line">
                {specs.slice(0, 6).map((s, i) => (
                  <div key={i} className="border-b border-line py-4 odd:pe-4 even:border-s even:ps-4">
                    <dt className="text-xs text-muted">{pick(s, "label", lang)}</dt>
                    <dd className="mt-1 font-semibold text-navy-900" dir="auto">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="#inquiry">{dict.common.requestQuote}</ButtonLink>
              {p.datasheet_url && (
                <a href={p.datasheet_url} target="_blank" rel="noopener noreferrer" className="inline-flex h-13 items-center justify-center gap-2 border border-navy-900/15 px-6 font-semibold text-navy-900 hover:border-navy-900">
                  <Download className="h-4 w-4" aria-hidden="true" /> {dict.common.datasheet}
                </a>
              )}
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-muted">
              <Leaf className="h-3 w-2.5" /> {dict.common.noPrices}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-paper py-16 md:py-24">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="space-y-14 lg:col-span-7">
            {pick(p, "description", lang) && (
              <div>
                <Eyebrow>{dict.common.description}</Eyebrow>
                <Prose text={pick(p, "description", lang)} className="mt-6 text-lg text-navy-800" />
              </div>
            )}
            {specs.length > 0 && (
              <div>
                <Eyebrow>{dict.common.specifications}</Eyebrow>
                <table className="mt-6 w-full border-collapse bg-white text-start">
                  <tbody>
                    {specs.map((s, i) => (
                      <tr key={i} className="border-b border-line">
                        <th scope="row" className="w-1/2 px-5 py-4 text-start font-medium text-muted">{pick(s, "label", lang)}</th>
                        <td className="px-5 py-4 font-semibold text-navy-900" dir="auto">{s.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {models.length > 0 && (
              <div>
                <Eyebrow>{dict.common.models}</Eyebrow>
                <ul className="mt-6 grid gap-px bg-line sm:grid-cols-2">
                  {models.map((m, i) => (
                    <li key={i} className="flex gap-4 bg-white p-5">
                      <FileText className="mt-0.5 h-5 w-5 shrink-0 text-leaf-ink" aria-hidden="true" />
                      <div>
                        <p className="font-display-latin font-bold text-navy-900" dir="ltr">{m.name}</p>
                        {m.details && <p className="mt-1 text-sm text-muted" dir="auto">{m.details}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {apps.length > 0 && (
              <div>
                <Eyebrow>{dict.common.applications}</Eyebrow>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {apps.map((a, i) => (
                    <li key={i} className="flex items-center gap-3 bg-white px-5 py-4 font-medium text-navy-900">
                      <Leaf className="h-3.5 w-3" /> {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <aside id="inquiry" className="lg:col-span-5">
            <div className="border border-line bg-white p-7 sm:p-9 lg:sticky lg:top-[calc(var(--header-h)+24px)]">
              <h2 className="text-2xl font-bold text-navy-900">{dict.common.requestQuote}</h2>
              <p className="mt-2 mb-7 text-sm text-muted">{dict.common.noPrices}</p>
              <LeadForm type="product" locale={lang} t={dict.forms} product={{ id: p.id, name }} />
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-y bg-white">
          <div className="container-x">
            <h2 className="flex items-center gap-3 text-2xl font-bold text-navy-900">
              <Leaf className="h-4 w-3" /> {dict.common.relatedProducts}
            </h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r, i) => (
                <ProductCard key={r.id} p={r} locale={lang} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

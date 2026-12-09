import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { isLocale, pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getBrand, getCategories, getContactInfo, getProducts } from "@/lib/data";
import { CtaBand } from "@/components/site/blocks";
import { ProductCard } from "@/components/site/cards";
import { EmptyState, Eyebrow, Leaf, Media, Prose, ButtonLink } from "@/components/ui/primitives";
import { artForSlug } from "@/components/art/TechArt";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { waLink } from "@/lib/phone";

export const revalidate = 300;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/brands/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const b = await getBrand(slug);
  if (!b) return {};
  const dict = getDictionary(lang);
  return pageMetadata({ locale: lang, path: `/brands/${b.slug}`, title: `${b.name} — ${pick(b, "tagline", lang) || dict.common.authorizedDistributor}`, description: pick(b, "description", lang), image: b.cover_image_url });
}

export default async function BrandPage({ params }: PageProps<"/[lang]/brands/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const b = await getBrand(slug);
  if (!b) notFound();
  const dict = getDictionary(lang);
  const [products, categories, contact] = await Promise.all([getProducts({ brandId: b.id.startsWith("fallback") ? "00000000-0000-0000-0000-000000000000" : b.id }), getCategories(), getContactInfo()]);
  const usedCats = categories.filter((c) => products.some((p) => p.category_id === c.id));
  const tagline = pick(b, "tagline", lang) || dict.common.authorizedDistributor;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={JsonLd({ data: { "@context": "https://schema.org", "@type": "Brand", name: b.name, description: pick(b, "description", lang), ...(b.logo_url ? { logo: b.logo_url } : {}) } })} />
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 bg-grid" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <nav aria-label="Breadcrumb" className="mb-10 text-sm text-navy-300">
              <Link href={`/${lang}`} className="hover:text-leaf">{dict.nav.home}</Link>
              <span className="mx-2">/</span>
              <Link href={`/${lang}/products`} className="hover:text-leaf">{dict.nav.products}</Link>
              <span className="mx-2">/</span>
              <span className="text-white">{b.name}</span>
            </nav>
            <p className="inline-flex items-center gap-2 border border-leaf/40 px-3 py-1.5 text-sm font-semibold text-leaf">
              <Leaf className="h-3 w-2.5" /> {tagline}
            </p>
            <h1 className="mt-8">
              {b.logo_url ? (
                <span className="inline-flex bg-white px-8 py-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.logo_url} alt={`${b.name}`} className="h-20 w-auto object-contain" />
                </span>
              ) : (
                <span className="font-display-latin block text-[clamp(4rem,11vw,9rem)] leading-[0.9] font-black tracking-tight">{b.name}</span>
              )}
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-navy-200">{pick(b, "description", lang)}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={`/${lang}/contact?form=quote`} variant="leaf">{dict.common.requestQuote}</ButtonLink>
              {b.website_url && (
                <a href={b.website_url} target="_blank" rel="noopener noreferrer" className="inline-flex h-13 items-center justify-center gap-2 border border-white/30 px-6 font-semibold hover:border-leaf hover:text-leaf">
                  {b.name} <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
          <div className="lg:col-span-5">
            <Media src={b.cover_image_url} alt={b.name} art="pump" priority className="aspect-[4/5] cut-corner" />
          </div>
        </div>
      </section>

      <section className="bg-white py-16 md:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow>{tagline}</Eyebrow>
            <h2 className="mt-5 text-3xl font-bold text-navy-900">{lang === "ar" ? `الهواري و${b.name}` : `AL HAWARY & ${b.name}`}</h2>
            {b.country && <p className="font-display-latin mt-4 text-sm tracking-[0.2em] text-muted uppercase">{b.country}</p>}
          </div>
          <div className="lg:col-span-7">
            <Prose text={pick(b, "distributor_info", lang)} className="text-lg text-navy-800" />
            {usedCats.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2">
                {usedCats.map((c) => (
                  <li key={c.id}>
                    <Link href={`/${lang}/products?category=${c.slug}&brand=${b.slug}`} className="inline-flex items-center gap-2 border border-line px-4 py-2 text-sm font-medium text-navy-900 hover:border-navy-900">
                      <Leaf className="h-3 w-2.5" /> {pick(c, "name", lang)}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {b.images?.length > 0 && (
          <div className="container-x mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {b.images.map((src, i) => (
              <Media key={i} src={src} alt={`${b.name} ${i + 1}`} className="aspect-[4/3]" />
            ))}
          </div>
        )}
      </section>

      <section className="section-y bg-paper">
        <div className="container-x">
          <h2 className="flex items-center gap-3 text-2xl font-bold text-navy-900">
            <Leaf className="h-4 w-3" /> {lang === "ar" ? `منتجات ${b.name}` : `${b.name} products`}
          </h2>
          <div className="mt-10">
            {products.length ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((p, i) => (
                  <ProductCard key={p.id} p={p} locale={lang} index={i} />
                ))}
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                <EmptyState title={dict.common.emptyProducts} action={<ButtonLink href={`/${lang}/contact?form=quote`}>{dict.common.requestQuote}</ButtonLink>} />
                <Media src={null} alt="" art={artForSlug(slug === "vansan" ? "submersible-motors" : "water-pumps")} className="hidden aspect-square lg:block" />
              </div>
            )}
          </div>
        </div>
      </section>

      <CtaBand locale={lang} title={lang === "ar" ? `تبحث عن منتجات ${b.name}؟` : `Looking for ${b.name} products?`} description={dict.common.noPrices} ctaLabel={dict.common.requestQuote} ctaHref="/contact?form=quote" phone={contact.phones[0]} whatsapp={waLink(contact.whatsapp)} />
    </>
  );
}

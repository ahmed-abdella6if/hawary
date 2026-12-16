import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, BadgeCheck } from "lucide-react";
import { isLocale, pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getBrand, getCategories, getContactInfo, getProducts } from "@/lib/data";
import { CtaBand } from "@/components/site/blocks";
import { ProductCard } from "@/components/site/cards";
import { EmptyState, Eyebrow, Leaf, Media, Prose, ButtonLink } from "@/components/ui/primitives";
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
  const label = b.is_authorized ? dict.common.authorizedDistributor : dict.common.sparePartsAvailable;
  return pageMetadata({ locale: lang, path: `/brands/${b.slug}`, title: `${b.name} — ${label}`, description: pick(b, "description", lang) || `${b.name} — ${label}`, image: b.cover_image_url });
}

export default async function BrandPage({ params }: PageProps<"/[lang]/brands/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const b = await getBrand(slug);
  if (!b) notFound();
  const dict = getDictionary(lang);
  const [products, categories, contact] = await Promise.all([getProducts({ brandId: b.id.startsWith("fallback") ? "00000000-0000-0000-0000-000000000000" : b.id }), getCategories(), getContactInfo()]);
  const usedCats = categories.filter((c) => b.category_ids?.includes(c.id) || products.some((p) => p.category_id === c.id));
  const tagline = b.is_authorized ? dict.common.authorizedDistributor : dict.common.sparePartsAvailable;
  const sparePartsText =
    pick(b, "distributor_info", lang) ||
    (lang === "ar"
      ? `نوفر قطع غيار ${b.name}، مع خدمات الصيانة والدعم الفني من خلال مركز الصيانة لدينا.`
      : `We supply ${b.name} spare parts, with maintenance and technical support from our maintenance center.`);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={JsonLd({ data: { "@context": "https://schema.org", "@type": "Brand", name: b.name, description: pick(b, "description", lang), ...(b.logo_url ? { logo: b.logo_url } : {}) } })} />
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 to-navy-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_0%,rgb(30_144_255/0.2),transparent_55%)]" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <nav aria-label="Breadcrumb" className="mb-10 text-sm text-navy-300">
              <Link href={`/${lang}`} className="hover:text-white">{dict.nav.home}</Link>
              <span className="mx-2">/</span>
              <Link href={`/${lang}/products`} className="hover:text-white">{dict.nav.products}</Link>
              <span className="mx-2">/</span>
              <span className="text-white">{b.name}</span>
            </nav>
            <div className="flex flex-wrap gap-2">
              {b.is_authorized && (
                <p className="inline-flex items-center gap-2 rounded-full bg-gold/15 px-4 py-1.5 text-sm font-bold text-gold">
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" /> {dict.common.authorizedDistributor}
                </p>
              )}
              <p className="inline-flex items-center rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold text-navy-100">{dict.common.sparePartsAvailable}</p>
            </div>
            <h1 className="font-display-latin mt-6 text-[clamp(2.6rem,6vw,4.5rem)] leading-[1.05] font-black tracking-tight">{b.name}</h1>
            <div className="divider-grad mt-5" aria-hidden="true" />
            <p className="mt-6 max-w-2xl text-lg leading-[1.9] text-navy-200">{pick(b, "description", lang)}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={`/${lang}/contact?form=quote`} variant="leaf">{lang === "ar" ? "اطلب قطع غيار أو عرض سعر" : "Request spare parts or a quote"}</ButtonLink>
              {b.website_url && (
                <a href={b.website_url} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border-2 border-white/30 px-6 font-extrabold hover:border-white hover:bg-white/10">
                  {b.name} <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="flex aspect-[4/3] items-center justify-center rounded-[22px] bg-white p-10 shadow-[0_30px_60px_-25px_rgb(0_0_0/0.55)] ring-1 ring-white/20 sm:p-14">
              {b.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={b.logo_url} alt={`${b.name} logo`} className="max-h-full w-full object-contain" />
              ) : (
                <span className="font-display-latin text-center text-[clamp(2.5rem,6vw,4.5rem)] leading-none font-black tracking-tight text-navy-900">{b.name}</span>
              )}
            </div>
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
            <Prose text={sparePartsText} className="text-lg text-navy-800" />
            {usedCats.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2">
                {usedCats.map((c) => (
                  <li key={c.id}>
                    <Link href={`/${lang}/products?category=${c.slug}&brand=${b.slug}`} className="inline-flex items-center gap-2 rounded-full border-2 border-navy-100 px-4 py-2 text-sm font-bold text-navy-900 hover:border-sky hover:text-sky-ink">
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
              <Media key={i} src={src} alt={`${b.name} ${i + 1}`} className="aspect-[4/3] cut-corner" />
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
              <EmptyState title={dict.common.emptyProducts} action={<ButtonLink href={`/${lang}/contact?form=quote`}>{dict.common.requestQuote}</ButtonLink>} />
            )}
          </div>
        </div>
      </section>

      <CtaBand locale={lang} title={lang === "ar" ? `تحتاج منتجات أو قطع غيار ${b.name}؟` : `Need ${b.name} products or spare parts?`} description={dict.common.noPrices} ctaLabel={dict.common.requestQuote} ctaHref="/contact?form=quote" phone={contact.phones[0]} whatsapp={waLink(contact.whatsapp)} />
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getContactInfo, getProduct, getProducts } from "@/lib/data";
import { ProductCard } from "@/components/site/cards";
import { LeadForm } from "@/components/forms/LeadForm";
import { ButtonLink, Leaf, Media, Prose } from "@/components/ui/primitives";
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
  const [p, contact] = await Promise.all([getProduct(slug), getContactInfo()]);
  if (!p) notFound();
  const dict = getDictionary(lang);
  const name = pick(p, "name", lang);
  const text = pick(p, "summary", lang) || pick(p, "description", lang);
  const related = (await getProducts({ categoryId: p.category_id ?? undefined, limit: 5 })).filter((x) => x.id !== p.id).slice(0, 4);

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: text,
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
        <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            {p.images?.[0] ? (
              <Media src={p.images[0]} alt={name} priority className="aspect-[4/3] rounded-[18px] border border-line bg-white" imgClassName="object-contain! p-8" sizes="(min-width:1024px) 50vw, 100vw" />
            ) : (
              <Media src={null} alt={name} art={artForSlug(p.category?.slug)} className="aspect-[4/3]" placeholderLabel={dict.common.placeholderNote} />
            )}
          </div>
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-3">
              {p.category && <span className="text-sm font-semibold text-leaf-ink">{pick(p.category, "name", lang)}</span>}
              {p.brand && (
                <Link href={`/${lang}/brands/${p.brand.slug}`} className="font-display-latin bg-navy-900 px-3 py-1.5 text-xs font-bold tracking-[0.15em] text-white hover:bg-navy-800">
                  {p.brand.name}
                </Link>
              )}
            </div>
            <h1 className="mt-5 text-[clamp(1.9rem,3.4vw,2.8rem)] leading-tight font-bold text-navy-900">{name}</h1>
            {text && <Prose text={text} className="mt-5 text-lg leading-relaxed text-navy-800" />}
            <div className="mt-9">
              <ButtonLink href="#inquiry">{dict.common.requestQuote}</ButtonLink>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-muted">
              <Leaf className="h-3 w-2.5" /> {dict.common.noPrices}
            </p>
          </div>
        </div>
      </section>

      <section id="inquiry" className="scroll-mt-[calc(var(--header-h)+16px)] bg-paper py-16 md:py-20">
        <div className="container-x">
          <div className="mx-auto max-w-3xl rounded-[18px] border border-line bg-white p-7 sm:p-10">
            <h2 className="text-2xl font-bold text-navy-900">{dict.common.requestQuote}</h2>
            <p className="mt-2 mb-7 text-sm text-muted">{dict.common.noPrices}</p>
            <LeadForm type="product" locale={lang} t={dict.forms} product={{ id: p.id, name }} whatsapp={contact.whatsapp} />
          </div>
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

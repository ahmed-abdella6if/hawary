import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { isLocale, pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getBrands, getCategories, getPageContent, getProducts } from "@/lib/data";
import { PageHero } from "@/components/site/blocks";
import { ProductCard, CategoryCard } from "@/components/site/cards";
import { ButtonLink, EmptyState, Leaf, SectionHeading, cn } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/products">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const sp = await searchParams;
  const [content, categories] = await Promise.all([getPageContent("products"), getCategories()]);
  const cat = categories.find((c) => c.slug === sp.category);
  const d = content["products.hero"];
  return pageMetadata({
    locale: lang,
    path: cat ? `/products?category=${cat.slug}` : "/products",
    title: cat ? pick(cat, "name", lang) : getDictionary(lang).nav.products,
    description: cat ? pick(cat, "description", lang) : pick(d, "description", lang),
  });
}

export default async function ProductsPage({ params, searchParams }: PageProps<"/[lang]/products">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const sp = await searchParams;
  const dict = getDictionary(lang);
  const [content, categories, brands] = await Promise.all([getPageContent("products"), getCategories(), getBrands()]);
  const activeCat = categories.find((c) => c.slug === sp.category);
  const activeBrand = brands.find((b) => b.slug === sp.brand);
  const products = await getProducts({ categoryId: activeCat?.id, brandId: activeBrand?.id });
  const d = content["products.hero"];
  const base = `/${lang}/products`;
  const qs = (o: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries(o).filter(([, v]) => v) as [string, string][]);
    const s = p.toString();
    return s ? `${base}?${s}` : base;
  };

  return (
    <>
      <PageHero locale={lang} eyebrow={pick(d, "eyebrow", lang)} title={activeCat ? pick(activeCat, "name", lang) : pick(d, "title", lang)} description={activeCat ? pick(activeCat, "description", lang) : pick(d, "description", lang)} image={(activeCat?.image_url as string) || (d.image as string)} art="motor" crumbs={[{ label: dict.nav.products, href: base }, ...(activeCat ? [{ label: pick(activeCat, "name", lang) }] : [])]} />

      {/* brands strip */}
      {brands.length > 0 && (
        <section className="border-b border-line bg-white">
          <div className="container-x flex flex-col gap-6 py-8 md:flex-row md:items-center md:justify-between">
            <p className="flex items-center gap-3 font-semibold text-navy-900">
              <Leaf className="h-3.5 w-3" /> {dict.common.authorizedDistributor}
            </p>
            <ul className="flex flex-wrap gap-3">
              {brands.map((b) => (
                <li key={b.id}>
                  <Link href={`/${lang}/brands/${b.slug}`} className="group flex h-14 items-center gap-3 border border-line px-6 transition-colors hover:border-navy-900">
                    <span className="font-display-latin text-xl font-black tracking-tight text-navy-900">{b.name}</span>
                    <ArrowUpRight className="h-4 w-4 text-muted transition-colors group-hover:text-navy-900 rtl:-scale-x-100" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section-y bg-paper">
        <div className="container-x">
          {/* filters */}
          <nav aria-label={dict.common.category} className="scroll-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
            <FilterLink href={qs({ brand: activeBrand?.slug })} active={!activeCat}>{dict.common.all}</FilterLink>
            {categories.map((c) => (
              <FilterLink key={c.id} href={qs({ category: c.slug, brand: activeBrand?.slug })} active={activeCat?.id === c.id}>
                {pick(c, "name", lang)}
              </FilterLink>
            ))}
          </nav>
          {brands.length > 1 && (
            <nav aria-label={dict.common.brand} className="mt-3 flex flex-wrap gap-2">
              <FilterLink small href={qs({ category: activeCat?.slug })} active={!activeBrand}>{dict.common.all}</FilterLink>
              {brands.map((b) => (
                <FilterLink small key={b.id} href={qs({ category: activeCat?.slug, brand: b.slug })} active={activeBrand?.id === b.id}>{b.name}</FilterLink>
              ))}
            </nav>
          )}

          <div className="mt-12">
            {products.length > 0 ? (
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

      {!activeCat && products.length === 0 && categories.length > 0 && (
        <section className="section-y bg-white">
          <div className="container-x">
            <SectionHeading eyebrow={dict.common.category} title={lang === "ar" ? "فئات المنتجات" : "Product categories"} />
            <div className="mt-12 grid auto-rows-[280px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((c, i) => (
                <CategoryCard key={c.id} c={c} locale={lang} index={i} placeholder={dict.common.placeholderNote} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-navy-900 text-white">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
          <p className="max-w-2xl text-xl">{dict.common.noPrices}</p>
          <ButtonLink href={`/${lang}/contact?form=quote`} variant="leaf">{dict.common.requestQuote}</ButtonLink>
        </div>
      </section>
    </>
  );
}

function FilterLink({ href, active, children, small }: { href: string; active: boolean; children: React.ReactNode; small?: boolean }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "shrink-0 border whitespace-nowrap transition-colors",
        small ? "px-3.5 py-1.5 text-sm" : "px-5 py-2.5 font-medium",
        active ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-navy-800 hover:border-navy-900",
      )}
    >
      {children}
    </Link>
  );
}

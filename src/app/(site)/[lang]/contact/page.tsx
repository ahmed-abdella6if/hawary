import { notFound } from "next/navigation";
import { Clock, Mail, MapPin, Phone, Wrench, ExternalLink } from "lucide-react";
import { isLocale, pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getCategories, getContactInfo, getPageContent } from "@/lib/data";
import { PageHero } from "@/components/site/blocks";
import { FormTabs } from "@/components/forms/FormTabs";
import { SocialIcon } from "@/components/site/SocialIcons";
import { Leaf } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/seo";
import { telLink, waLink } from "@/lib/phone";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = (await getPageContent("contact"))["contact.hero"];
  return pageMetadata({ locale: lang, path: "/contact", title: getDictionary(lang).nav.contact, description: pick(d, "description", lang) });
}

/** Only allow Google Maps embeds in the iframe. */
function safeEmbed(url: string | null) {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && /(^|\.)google\.[a-z.]+$/.test(u.hostname) && u.pathname.startsWith("/maps") ? url : null;
  } catch {
    return null;
  }
}

export default async function ContactPage({ params, searchParams }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const sp = await searchParams;
  const dict = getDictionary(lang);
  const [content, contact, categories] = await Promise.all([getPageContent("contact"), getContactInfo(), getCategories()]);
  const d = content["contact.hero"];
  const c = contact as unknown as Record<string, unknown>;
  const initial = sp.form === "maintenance" ? "maintenance" : sp.form === "general" ? "general" : "quote";
  const wa = waLink(contact.whatsapp);
  const embed = safeEmbed(contact.map_embed_url);

  const blocks = [
    { Icon: Phone, label: dict.contact.phones, body: contact.phones.length ? contact.phones.map((p) => <a key={p} href={telLink(p)} dir="ltr" className="block hover:text-leaf-ink">{p}</a>) : null },
    { Icon: Mail, label: dict.contact.email, body: contact.email ? <a href={`mailto:${contact.email}`} className="hover:text-leaf-ink">{contact.email}</a> : null },
    { Icon: MapPin, label: dict.contact.address, body: pick(c, "address", lang) || null, link: contact.map_url },
    { Icon: Wrench, label: dict.contact.maintenanceAddress, body: pick(c, "maintenance_address", lang) || null, link: contact.maintenance_map_url },
    { Icon: Clock, label: dict.contact.hours, body: pick(c, "working_hours", lang) ? <span className="whitespace-pre-line">{pick(c, "working_hours", lang)}</span> : null },
  ];

  const socials = (["facebook", "instagram", "linkedin", "youtube", "tiktok"] as const).filter((s) => c[`${s}_url`]);

  return (
    <>
      <PageHero locale={lang} compact eyebrow={pick(d, "eyebrow", lang)} title={pick(d, "title", lang)} description={pick(d, "description", lang)} crumbs={[{ label: dict.nav.contact }]} />

      <section className="section-y bg-white">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <ul className="divide-y divide-line border-y border-line">
              {blocks.map(({ Icon, label, body, link }) => (
                <li key={label} className="flex gap-5 py-7">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-navy-900 text-leaf">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-muted">{label}</h2>
                    <div className="mt-1.5 text-lg font-medium text-navy-900">{body ?? <span className="text-base text-navy-300">{dict.contact.notSet}</span>}</div>
                    {link && (
                      <a href={link} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-ink hover:underline">
                        {dict.contact.openMap} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 bg-[#25D366] px-5 font-semibold text-white hover:brightness-95">
                  <SocialIcon name="whatsapp" className="h-5 w-5" /> {dict.common.whatsapp}
                </a>
              )}
              {socials.map((s) => (
                <a key={s} href={c[`${s}_url`] as string} target="_blank" rel="noopener noreferrer" aria-label={s} className="flex h-12 w-12 items-center justify-center rounded-[18px] border border-line text-navy-900 hover:border-navy-900">
                  <SocialIcon name={s} className="h-5 w-5" />
                </a>
              ))}
            </div>
          </aside>

          <div className="lg:col-span-8">
            <div className="rounded-[18px] border border-line bg-white p-6 shadow-[0_30px_60px_-40px_rgb(7_30_52/0.35)] sm:p-10" id="forms">
              <FormTabs locale={lang} t={dict.forms} initial={initial} whatsapp={contact.whatsapp} categories={categories.map((x) => ({ value: x.slug, label: pick(x, "name", lang) }))} />
            </div>
          </div>
        </div>
      </section>

      {embed && (
        <section aria-label={dict.contact.mapTitle} className="bg-paper">
          <div className="container-x pb-24">
            <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold text-navy-900">
              <Leaf className="h-4 w-3" /> {dict.contact.mapTitle}
            </h2>
            <iframe
              src={embed}
              title={dict.contact.mapTitle}
              className="h-[440px] w-full border-0 grayscale-[35%]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </section>
      )}
    </>
  );
}

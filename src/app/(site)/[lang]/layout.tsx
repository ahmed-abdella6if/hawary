import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { IBM_Plex_Sans_Arabic, IBM_Plex_Sans, Archivo } from "next/font/google";
import "../../globals.css";
import { dirOf, isLocale, locales, pick } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getContactInfo } from "@/lib/data";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Reveal } from "@/components/site/Reveal";
import { SocialIcon } from "@/components/site/SocialIcons";
import { waLink } from "@/lib/phone";
import { SITE_URL } from "@/lib/supabase/env";
import { JsonLd } from "@/lib/seo";

const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-plex-arabic", display: "swap" });
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-plex", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], weight: ["500", "700", "800", "900"], variable: "--font-archivo", display: "swap" });

export const revalidate = 300;
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#0d2e3f", width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const ar = lang === "ar";
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: ar ? "الهواري | خبرة منذ 1989 — مواتير وطلمبات المياه وتوريدات الري الحديث" : "AL HAWARY | Since 1989 — Water Pumps, Submersible Motors & Irrigation Supplies",
      template: ar ? "%s" : "%s",
    },
    description: ar
      ? "الهواري منذ 1989: موزع معتمد لـ VANSAN وCAPRARI، توريد مواتير وطلمبات المياه وطلمبات الآبار وتوريدات الري الحديث، مع مركز صيانة متخصص للطلمبات والمواتير ودعم فني وخدمة ما بعد البيع."
      : "AL HAWARY since 1989: authorized VANSAN and CAPRARI distributor supplying water pumps, submersible motors, deep well pumps and irrigation equipment, with a specialised pump and motor maintenance center.",
    applicationName: ar ? "الهواري" : "AL HAWARY",
    formatDetection: { telephone: false },
    icons: { icon: "/icon.png", apple: "/apple-icon.png" },
  };
}

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const contact = await getContactInfo();
  const wa = waLink(contact.whatsapp, lang === "ar" ? "مرحبًا، أود الاستفسار عن خدمات الهواري" : "Hello, I'd like to ask about AL HAWARY's services");

  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "AL HAWARY",
    alternateName: "الهواري",
    url: `${SITE_URL}/${lang}`,
    logo: `${SITE_URL}/brand/logo-full.png`,
    foundingDate: "1989",
    slogan: dict.brand.tagline,
    description: dict.footer.about,
    ...(contact.email ? { email: contact.email } : {}),
    ...(contact.phones[0] ? { telephone: contact.phones[0] } : {}),
    ...(pick(contact as never, "address", lang) ? { address: pick(contact as never, "address", lang) } : {}),
    sameAs: [contact.facebook_url, contact.instagram_url, contact.linkedin_url, contact.youtube_url].filter(Boolean),
  };

  return (
    <html lang={lang} dir={dirOf(lang)} className={`${plexArabic.variable} ${plex.variable} ${archivo.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={JsonLd({ data: org })} />
      </head>
      <body className="min-h-dvh">
        <Header locale={lang} dict={dict} phone={contact.phones[0]} email={contact.email} />
        <main id="main">{children}</main>
        <Footer locale={lang} dict={dict} contact={contact} />
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={dict.common.whatsapp}
            className="group fixed bottom-6 end-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgb(0_0_0/0.45)] transition-transform hover:scale-105"
          >
            <span className="absolute inset-0 rounded-full bg-[#25D366] [animation:pulse-ring_2.4s_ease-out_infinite]" aria-hidden="true" />
            <SocialIcon name="whatsapp" className="relative h-7 w-7" />
          </a>
        )}
        <Reveal />
      </body>
    </html>
  );
}

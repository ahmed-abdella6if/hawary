import type { Metadata } from "next";
import { SITE_URL } from "./supabase/env";
import type { Locale } from "./i18n/config";

const NAME = { ar: "الهواري", en: "AL HAWARY" };

export function pageMetadata({
  locale, path = "", title, description, image, noindex,
}: { locale: Locale; path?: string; title: string; description?: string; image?: string | null; noindex?: boolean }): Metadata {
  const clean = path === "/" ? "" : path;
  const url = `${SITE_URL}/${locale}${clean}`;
  const fullTitle = title.includes(NAME[locale]) ? title : `${title} | ${NAME[locale]}`;
  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: url,
      languages: { ar: `${SITE_URL}/ar${clean}`, en: `${SITE_URL}/en${clean}`, "x-default": `${SITE_URL}/ar${clean}` },
    },
    openGraph: {
      type: "website",
      url,
      title: fullTitle,
      description,
      siteName: locale === "ar" ? "الهواري | خبرة منذ 1989" : "AL HAWARY | Since 1989",
      locale: locale === "ar" ? "ar_EG" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_EG"],
      images: [{ url: image || `${SITE_URL}/brand/og.png`, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // Stringified JSON with `<` escaped so CMS text can never close the script tag.
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

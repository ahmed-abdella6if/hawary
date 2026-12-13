import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { pick } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Category, ContactInfo } from "@/lib/types";
import { SocialIcon } from "./SocialIcons";
import { telLink } from "@/lib/phone";

export function Footer({ locale, dict, contact, categories = [] }: { locale: Locale; dict: Dictionary; contact: ContactInfo; categories?: Category[] }) {
  const b = `/${locale}`;
  const links = [
    [dict.nav.about, `${b}/about`],
    [dict.nav.products, `${b}/products`],
    [dict.nav.maintenance, `${b}/maintenance`],
    [dict.nav.services, `${b}/services`],
    [dict.nav.warranty, `${b}/warranty`],
    [dict.nav.projects, `${b}/projects`],
    [dict.nav.contact, `${b}/contact`],
  ];
  const socials = (
    [
      ["facebook", contact.facebook_url],
      ["instagram", contact.instagram_url],
      ["linkedin", contact.linkedin_url],
      ["youtube", contact.youtube_url],
      ["tiktok", contact.tiktok_url],
    ] as const
  ).filter(([, url]) => !!url);
  const address = pick(contact as unknown as Record<string, unknown>, "address", locale);
  const hours = pick(contact as unknown as Record<string, unknown>, "working_hours", locale);

  return (
    <footer className="relative overflow-hidden bg-navy-950 text-[#6090b8]">

      <div className="container-x relative grid gap-14 py-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="inline-flex rounded-[14px] bg-white p-4">
            <Image src="/brand/logo-full.png" alt={dict.brand.full} width={1060} height={730} className="h-20 w-auto" />
          </div>
          <p className="mt-7 max-w-sm text-[0.9rem] leading-[1.9]">{dict.footer.about}</p>
          <p className="mt-5 text-lg font-black text-white">
            {dict.brand.name} <span className="text-gold">| {dict.brand.tagline}</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-10 lg:col-span-4">
        <div>
          <h2 className="text-base font-extrabold text-white">{dict.footer.quickLinks}</h2>
          <ul className="mt-6 grid gap-3">
            {links.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="transition-colors hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {categories.length > 0 && (
          <div>
            <h2 className="text-base font-extrabold text-white">{dict.nav.products}</h2>
            <ul className="mt-6 grid gap-3">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`${b}/products?category=${c.slug}`} className="transition-colors hover:text-white">
                    {pick(c as unknown as Record<string, unknown>, "name", locale)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        </div>

        <div className="lg:col-span-4">
          <h2 className="text-base font-extrabold text-white">{dict.footer.contact}</h2>
          <ul className="mt-6 grid gap-4">
            {contact.phones.map((p) => (
              <li key={p} className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
                <a href={telLink(p)} dir="ltr" className="hover:text-white">{p}</a>
              </li>
            ))}
            {contact.email && (
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-gold" aria-hidden="true" />
                <a href={`mailto:${contact.email}`} className="hover:text-white">{contact.email}</a>
              </li>
            )}
            {address && (
              <li className="flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span>{address}</span>
              </li>
            )}
            {hours && (
              <li className="flex items-start gap-3">
                <Clock className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span className="whitespace-pre-line">{hours}</span>
              </li>
            )}
            {!contact.phones.length && !contact.email && !address && (
              <li>
                <Link href={`${b}/contact`} className="text-white underline underline-offset-4 hover:text-white">{dict.nav.contact}</Link>
              </li>
            )}
          </ul>
          {socials.length > 0 && (
            <div className="mt-8 flex items-center gap-2">
              <span className="sr-only">{dict.footer.follow}</span>
              {socials.map(([name, url]) => (
                <a key={name} href={url!} target="_blank" rel="noopener noreferrer" aria-label={name}
                   className="flex h-10 w-10 items-center justify-center border border-white/15 transition-colors hover:border-leaf hover:text-white">
                  <SocialIcon name={name} />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="relative border-t border-white/[0.08]">
        <div className="container-x py-6 text-center text-[0.8rem]">
          <p>© {new Date().getFullYear()} {dict.brand.full} — {dict.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}

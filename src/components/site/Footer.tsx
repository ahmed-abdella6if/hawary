import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { pick } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { ContactInfo } from "@/lib/types";
import { Leaf } from "@/components/ui/primitives";
import { SocialIcon } from "./SocialIcons";
import { telLink } from "@/lib/phone";

export function Footer({ locale, dict, contact }: { locale: Locale; dict: Dictionary; contact: ContactInfo }) {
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
    <footer className="relative overflow-hidden bg-navy-950 text-navy-200">
      <div className="absolute inset-0 bg-grid opacity-50" aria-hidden="true" />
      {/* the 1989 watermark */}
      <p aria-hidden="true" className="font-display-latin pointer-events-none absolute -bottom-[0.18em] end-[-0.04em] text-[clamp(8rem,24vw,22rem)] leading-none font-black text-white/[0.035] select-none">
        1989
      </p>

      <div className="container-x relative grid gap-14 py-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="inline-flex bg-white p-4">
            <Image src="/brand/logo-full.png" alt={dict.brand.full} width={1060} height={730} className="h-20 w-auto" />
          </div>
          <p className="mt-8 max-w-sm leading-relaxed">{dict.footer.about}</p>
          <p className="mt-6 flex items-center gap-3 text-white">
            <Leaf className="h-3.5 w-3" /> {dict.brand.tagline}
          </p>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-sm font-semibold tracking-wider text-white uppercase">{dict.footer.quickLinks}</h2>
          <ul className="mt-6 grid gap-3">
            {links.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="transition-colors hover:text-leaf">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5">
          <h2 className="text-sm font-semibold tracking-wider text-white uppercase">{dict.footer.contact}</h2>
          <ul className="mt-6 grid gap-4">
            {contact.phones.map((p) => (
              <li key={p} className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-leaf" aria-hidden="true" />
                <a href={telLink(p)} dir="ltr" className="hover:text-leaf">{p}</a>
              </li>
            ))}
            {contact.email && (
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-leaf" aria-hidden="true" />
                <a href={`mailto:${contact.email}`} className="hover:text-leaf">{contact.email}</a>
              </li>
            )}
            {address && (
              <li className="flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
                <span>{address}</span>
              </li>
            )}
            {hours && (
              <li className="flex items-start gap-3">
                <Clock className="mt-1 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
                <span className="whitespace-pre-line">{hours}</span>
              </li>
            )}
            {!contact.phones.length && !contact.email && !address && (
              <li>
                <Link href={`${b}/contact`} className="text-white underline underline-offset-4 hover:text-leaf">{dict.nav.contact}</Link>
              </li>
            )}
          </ul>
          {socials.length > 0 && (
            <div className="mt-8 flex items-center gap-2">
              <span className="sr-only">{dict.footer.follow}</span>
              {socials.map(([name, url]) => (
                <a key={name} href={url!} target="_blank" rel="noopener noreferrer" aria-label={name}
                   className="flex h-10 w-10 items-center justify-center border border-white/15 transition-colors hover:border-leaf hover:text-leaf">
                  <SocialIcon name={name} />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {dict.brand.full}. {dict.footer.rights}.</p>
          <p className="font-display-latin tracking-[0.25em] text-navy-300">EST. 1989</p>
        </div>
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Phone, Globe } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/components/ui/primitives";
import { SocialIcon } from "./SocialIcons";

type Props = { locale: Locale; dict: Dictionary; phone?: string | null; email?: string | null; whatsapp?: string | null };

export function Header({ locale, dict, phone, whatsapp }: Props) {
  const pathname = usePathname() ?? `/${locale}`;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close the menu after navigation (adjust state during render instead of in an effect)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const base = `/${locale}`;
  const items = [
    { href: base, label: dict.nav.home },
    { href: `${base}/about`, label: dict.nav.about },
    { href: `${base}/products`, label: dict.nav.products },
    { href: `${base}/maintenance`, label: dict.nav.maintenance },
    { href: `${base}/services`, label: dict.nav.services },
    { href: `${base}/projects`, label: dict.nav.projects },
    { href: `${base}/contact`, label: dict.nav.contact },
  ];
  const isActive = (href: string) => (href === base ? pathname === base : pathname.startsWith(href));
  const other = locale === "ar" ? "en" : "ar";
  const switchHref = pathname.replace(/^\/(ar|en)(?=\/|$)/, `/${other}`) || `/${other}`;
  const setLangCookie = () => {
    document.cookie = `NEXT_LOCALE=${other}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:bg-leaf focus:px-4 focus:py-2 focus:text-navy-950">
        {dict.nav.skip}
      </a>

      <header
        className={cn(
          "sticky top-0 z-50 border-b border-white/[0.07] bg-navy-950/[0.97] backdrop-blur-md transition-shadow duration-300",
          scrolled && "shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)]",
        )}
      >
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link href={base} className="flex items-center gap-3" aria-label={dict.brand.full}>
            <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-white p-1.5 shadow-[0_4px_14px_rgb(0_0_0/0.25)]">
              <Image src="/brand/logo-mark.png" alt="" width={370} height={470} priority className="h-full w-auto" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[1.05rem] font-black text-white">{dict.brand.name}</span>
              <span className="text-[0.68rem] font-semibold text-navy-300">{dict.brand.tagline}</span>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {items.map((it) => (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    aria-current={isActive(it.href) ? "page" : undefined}
                    className={cn(
                      "relative px-3 py-2 text-[0.88rem] font-bold transition-colors",
                      "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-[2px] after:rounded after:bg-gold after:transition-transform after:duration-300",
                      isActive(it.href) ? "text-white after:scale-x-100" : "text-navy-200 after:scale-x-0 hover:text-white",
                    )}
                  >
                    {it.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link href={switchHref} onClick={setLangCookie} hrefLang={other} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-bold text-navy-200 transition-colors hover:text-white">
              <Globe className="hidden h-4 w-4 sm:block" aria-hidden="true" />
              {locale === "ar" ? "EN" : "ع"}
            </Link>
            {whatsapp ? (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-wa hidden h-10 items-center gap-2 rounded-lg px-5 text-[0.82rem] font-extrabold text-white transition-all hover:-translate-y-px hover:shadow-[0_6px_20px_rgb(37_211_102/0.4)] sm:inline-flex"
              >
                <SocialIcon name="whatsapp" className="h-4 w-4" /> {dict.common.whatsapp}
              </a>
            ) : (
              <Link href={`${base}/contact`} className="btn-gold hidden h-10 items-center rounded-lg px-5 text-[0.82rem] font-extrabold text-white sm:inline-flex">
                {dict.nav.cta}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center text-white xl:hidden"
              aria-label={dict.nav.menu}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* mobile menu */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={dict.nav.menu}
        className={cn(
          "fixed inset-0 z-[60] flex flex-col bg-navy-950/[0.98] text-white transition-[opacity,visibility] duration-300 xl:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <div className="container-x relative flex h-[var(--header-h)] items-center justify-between">
          <span className="text-base font-black">{dict.brand.name} <span className="text-gold">• 1989</span></span>
          <button type="button" onClick={() => setOpen(false)} className="inline-flex h-11 w-11 items-center justify-center" aria-label={dict.nav.close}>
            <X className="h-6 w-6" />
          </button>
        </div>
        <nav className="container-x relative flex-1 overflow-y-auto pb-10" aria-label="Mobile">
          <ul className="divide-y divide-white/[0.07]">
            {items.map((it, i) => (
              <li key={it.href} style={{ transitionDelay: open ? `${80 + i * 40}ms` : "0ms" }} className={cn("transition-all duration-500", open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0")}>
                <Link href={it.href} aria-current={isActive(it.href) ? "page" : undefined} className={cn("flex items-center py-4 text-lg font-bold", isActive(it.href) ? "text-gold" : "text-navy-200")}>
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3">
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-wa flex h-13 items-center justify-center gap-2 rounded-[10px] font-extrabold text-white">
                <SocialIcon name="whatsapp" className="h-5 w-5" /> {dict.common.whatsapp}
              </a>
            )}
            <Link href={`${base}/contact`} className="btn-gold flex h-13 items-center justify-center rounded-[10px] font-extrabold text-white">
              {dict.nav.cta}
            </Link>
            {phone && (
              <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex h-13 items-center justify-center gap-2 rounded-[10px] border-2 border-white/20 font-bold" dir="ltr">
                <Phone className="h-4 w-4" aria-hidden="true" /> {phone}
              </a>
            )}
            <Link href={switchHref} onClick={setLangCookie} hrefLang={other} className="flex h-12 items-center justify-center gap-2 text-navy-200">
              <Globe className="h-4 w-4" aria-hidden="true" /> {dict.nav.language}
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}

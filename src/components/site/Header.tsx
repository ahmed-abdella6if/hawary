"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Phone, Globe, ArrowUpRight } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Leaf, cn } from "@/components/ui/primitives";

type Props = { locale: Locale; dict: Dictionary; phone?: string | null; email?: string | null };

export function Header({ locale, dict, phone, email }: Props) {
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

      {/* utility bar */}
      <div className="hidden bg-navy-950 text-[0.8rem] text-navy-200 lg:block">
        <div className="container-x flex h-10 items-center justify-between">
          <p className="flex items-center gap-3">
            <Leaf className="h-3 w-2.5" />
            <span className="font-display-latin tracking-[0.2em] text-white">AL HAWARY • EST. 1989</span>
            <span className="text-navy-300">—</span>
            <span>{dict.brand.tagline}</span>
          </p>
          <div className="flex items-center gap-6">
            {phone && (
              <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-leaf" dir="ltr">
                <Phone className="h-3.5 w-3.5" aria-hidden="true" /> {phone}
              </a>
            )}
            {email && (
              <a href={`mailto:${email}`} className="hover:text-leaf" dir="ltr">
                {email}
              </a>
            )}
            <Link href={switchHref} onClick={setLangCookie} hrefLang={other} className="flex items-center gap-2 font-semibold text-white hover:text-leaf">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" /> {dict.nav.language}
            </Link>
          </div>
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-50 border-b bg-white/95 backdrop-blur-md transition-[box-shadow,border-color] duration-300",
          scrolled ? "border-transparent shadow-[0_10px_30px_-18px_rgb(13_46_63/0.35)]" : "border-line",
        )}
      >
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link href={base} className="flex items-center gap-3" aria-label={dict.brand.full}>
            <Image src="/brand/logo-mark.png" alt="" width={370} height={470} priority className="h-11 w-auto" />
            <span className="flex flex-col leading-none">
              <span className="text-[1.15rem] font-bold text-navy-900">{dict.brand.name}</span>
              <span className="font-display-latin mt-1 text-[0.62rem] tracking-[0.28em] text-muted">EST. 1989</span>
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
                      "relative px-3.5 py-2 text-[0.94rem] font-medium transition-colors",
                      "after:absolute after:inset-x-3.5 after:-bottom-[1px] after:h-[2px] after:origin-[inline-start] after:scale-x-0 after:bg-leaf-500 after:transition-transform after:duration-300 hover:after:scale-x-100",
                      isActive(it.href) ? "text-navy-900 after:scale-x-100" : "text-navy-700 hover:text-navy-900",
                    )}
                  >
                    {it.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link href={switchHref} onClick={setLangCookie} hrefLang={other} className="px-3 py-2 text-sm font-semibold text-navy-800 hover:text-navy-950 lg:hidden">
              {locale === "ar" ? "EN" : "ع"}
            </Link>
            <Link
              href={`${base}/contact`}
              className="hidden h-11 items-center gap-2 bg-navy-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 sm:inline-flex"
            >
              {dict.nav.cta}
              <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center text-navy-900 xl:hidden"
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
          "fixed inset-0 z-[60] flex flex-col bg-navy-950 text-white transition-[opacity,visibility] duration-300 xl:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <div className="absolute inset-0 bg-grid opacity-60" aria-hidden="true" />
        <div className="container-x relative flex h-[var(--header-h)] items-center justify-between">
          <span className="font-display-latin text-sm tracking-[0.3em] text-leaf">EST. 1989</span>
          <button type="button" onClick={() => setOpen(false)} className="inline-flex h-11 w-11 items-center justify-center" aria-label={dict.nav.close}>
            <X className="h-6 w-6" />
          </button>
        </div>
        <nav className="container-x relative flex-1 overflow-y-auto pb-10" aria-label="Mobile">
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {items.map((it, i) => (
              <li key={it.href} style={{ transitionDelay: open ? `${80 + i * 40}ms` : "0ms" }} className={cn("transition-all duration-500", open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0")}>
                <Link href={it.href} className="flex items-center justify-between py-5 text-2xl font-semibold">
                  <span>{it.label}</span>
                  <span className="font-display-latin text-sm text-navy-300">{String(i + 1).padStart(2, "0")}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3">
            <Link href={`${base}/contact`} className="flex h-14 items-center justify-center bg-leaf font-semibold text-navy-950">
              {dict.nav.cta}
            </Link>
            {phone && (
              <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex h-14 items-center justify-center gap-2 border border-white/20" dir="ltr">
                <Phone className="h-4 w-4" aria-hidden="true" /> {phone}
              </a>
            )}
            <Link href={switchHref} onClick={setLangCookie} hrefLang={other} className="flex h-14 items-center justify-center gap-2 text-navy-200">
              <Globe className="h-4 w-4" aria-hidden="true" /> {dict.nav.language}
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}

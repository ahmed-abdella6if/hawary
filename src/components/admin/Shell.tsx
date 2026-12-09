"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  LayoutDashboard, Inbox, FileText, Phone, Images, Package, Tags, BadgeCheck, Wrench, FolderKanban, Layers, Users, LogOut, Menu, X, Bell, ExternalLink, UserCog,
} from "lucide-react";
import { cn } from "@/components/ui/primitives";
import { ToastProvider } from "./ui";
import { signOut } from "@/app/(admin)/admin/actions";
import type { AdminRole } from "@/lib/admin/auth";

type Unread = { count: number; latest: { id: string; ref: number; full_name: string; type: string; created_at: string }[] };
const TYPE: Record<string, string> = { general: "تواصل عام", quote: "عرض سعر", product: "استفسار منتج", maintenance: "صيانة" };

export function AdminShell({ children, name, role, initialUnread }: { children: ReactNode; name: string; role: AdminRole; initialUnread: Unread }) {
  const pathname = usePathname() ?? "/admin";
  const [open, setOpen] = useState(false);
  const [bell, setBell] = useState(false);
  const [unread, setUnread] = useState<Unread>(initialUnread);
  const prev = useRef(initialUnread.count);

  // close the menu after navigation (adjust state during render instead of in an effect)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Poll for new leads every 30s (and when the tab regains focus).
  useEffect(() => {
    let stop = false;
    const tick = async () => {
      try {
        const r = await fetch("/admin/api/unread", { cache: "no-store" });
        if (!r.ok || stop) return;
        const j: Unread = await r.json();
        setUnread(j);
        if (j.count > prev.current && document.hidden === false && "Notification" in window && Notification.permission === "granted") {
          new Notification("طلب جديد على موقع الهواري", { body: j.latest[0]?.full_name ?? "", icon: "/icon.png" });
        }
        prev.current = j.count;
      } catch {}
    };
    const t = setInterval(tick, 30_000);
    window.addEventListener("focus", tick);
    return () => {
      stop = true;
      clearInterval(t);
      window.removeEventListener("focus", tick);
    };
  }, []);

  useEffect(() => {
    document.title = document.title.replace(/^\(\d+\)\s*/, "");
    if (unread.count) document.title = `(${unread.count}) ${document.title}`;
  }, [unread.count, pathname]);

  const groups: { label: string; items: { href: string; label: string; Icon: typeof Inbox; badge?: number; min?: AdminRole }[] }[] = [
    { label: "عام", items: [
      { href: "/admin", label: "لوحة المعلومات", Icon: LayoutDashboard },
      { href: "/admin/leads", label: "الطلبات والعملاء", Icon: Inbox, badge: unread.count },
    ] },
    { label: "محتوى الموقع", items: [
      { href: "/admin/content", label: "صفحات الموقع", Icon: FileText },
      { href: "/admin/contact", label: "بيانات التواصل", Icon: Phone, min: "admin" },
      { href: "/admin/media", label: "مكتبة الوسائط", Icon: Images },
    ] },
    { label: "الكتالوج", items: [
      { href: "/admin/products", label: "المنتجات", Icon: Package },
      { href: "/admin/product_categories", label: "فئات المنتجات", Icon: Tags },
      { href: "/admin/brands", label: "العلامات التجارية", Icon: BadgeCheck },
      { href: "/admin/services", label: "الخدمات", Icon: Wrench },
    ] },
    { label: "المشروعات", items: [
      { href: "/admin/projects", label: "المشروعات", Icon: FolderKanban },
      { href: "/admin/project_categories", label: "فئات المشروعات", Icon: Layers },
    ] },
    { label: "الإعدادات", items: [
      { href: "/admin/users", label: "المسؤولون", Icon: Users, min: "owner" },
      { href: "/admin/account", label: "حسابي", Icon: UserCog },
    ] },
  ];
  const rank = { editor: 1, admin: 2, owner: 3 };
  const active = (h: string) => (h === "/admin" ? pathname === "/admin" : pathname.startsWith(h));

  const nav = (
    <nav className="flex-1 overflow-y-auto px-3 py-6" aria-label="لوحة التحكم">
      {groups.map((g) => {
        const items = g.items.filter((i) => !i.min || rank[role] >= rank[i.min]);
        if (!items.length) return null;
        return (
          <div key={g.label} className="mb-6">
            <p className="px-3 text-[0.7rem] font-semibold tracking-wider text-navy-300 uppercase">{g.label}</p>
            <ul className="mt-2 grid gap-0.5">
              {items.map(({ href, label, Icon, badge }) => (
                <li key={href}>
                  <Link href={href} aria-current={active(href) ? "page" : undefined} className={cn("flex items-center gap-3 px-3 py-2.5 text-sm transition-colors", active(href) ? "bg-white/10 text-white" : "text-navy-200 hover:bg-white/5 hover:text-white")}>
                    <Icon className={cn("h-[18px] w-[18px]", active(href) && "text-leaf")} />
                    <span className="flex-1">{label}</span>
                    {!!badge && <span className="min-w-5 rounded-full bg-leaf px-1.5 text-center text-xs font-bold text-navy-950">{badge}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <ToastProvider>
      <div className="flex min-h-dvh">
        {/* sidebar */}
        <aside className={cn("fixed inset-y-0 start-0 z-50 flex w-72 flex-col bg-navy-950 text-white transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0", open ? "translate-x-0" : "translate-x-full")}>
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
            <Link href="/admin" className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center bg-white p-1">
                <Image src="/brand/logo-mark.png" alt="" width={370} height={470} className="h-full w-auto" />
              </span>
              <span className="leading-tight">
                <span className="block font-bold">الهواري</span>
                <span className="font-display-latin block text-[0.6rem] tracking-[0.25em] text-navy-300">ADMIN · EST. 1989</span>
              </span>
            </Link>
            <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="إغلاق القائمة">
              <X className="h-5 w-5" />
            </button>
          </div>
          {nav}
          <div className="border-t border-white/10 p-4">
            <p className="truncate text-sm font-semibold">{name}</p>
            <p className="text-xs text-navy-300">{role === "owner" ? "مالك" : role === "admin" ? "مسؤول" : "محرر"}</p>
            <form action={signOut} className="mt-3">
              <button className="flex w-full items-center gap-2 px-0 py-1.5 text-sm text-navy-200 hover:text-white">
                <LogOut className="h-4 w-4" /> تسجيل الخروج
              </button>
            </form>
          </div>
        </aside>
        {open && <div className="fixed inset-0 z-40 bg-navy-950/50 lg:hidden" onClick={() => setOpen(false)} />}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-white px-4 md:px-8">
            <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="القائمة">
              <Menu className="h-6 w-6" />
            </button>
            <div className="flex-1" />
            <a href="/ar" target="_blank" className="hidden items-center gap-2 text-sm text-muted hover:text-navy-900 sm:flex">
              عرض الموقع <ExternalLink className="h-4 w-4" />
            </a>
            <div className="relative">
              <button
                onClick={() => {
                  setBell((b) => !b);
                  if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
                }}
                className="relative flex h-10 w-10 items-center justify-center hover:bg-paper"
                aria-label={`الإشعارات: ${unread.count} طلب جديد`}
                aria-expanded={bell}
              >
                <Bell className="h-5 w-5" />
                {unread.count > 0 && <span className="absolute top-1.5 end-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">{unread.count > 99 ? "99+" : unread.count}</span>}
              </button>
              {bell && (
                <div className="absolute end-0 top-12 w-80 border border-line bg-white shadow-xl">
                  <p className="border-b border-line px-4 py-3 text-sm font-bold">طلبات جديدة لم تُقرأ ({unread.count})</p>
                  <ul className="max-h-80 overflow-y-auto">
                    {unread.latest.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted">لا توجد طلبات جديدة</li>}
                    {unread.latest.map((l) => (
                      <li key={l.id}>
                        <Link href={`/admin/leads/${l.id}`} onClick={() => setBell(false)} className="block border-b border-line px-4 py-3 text-sm hover:bg-paper">
                          <span className="font-semibold">{l.full_name}</span>
                          <span className="mt-0.5 flex justify-between text-xs text-muted">
                            <span>{TYPE[l.type]} · #{l.ref}</span>
                            <span dir="ltr">{new Date(l.created_at).toLocaleString("ar-EG", { dateStyle: "short", timeStyle: "short" })}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href="/admin/leads?status=new" onClick={() => setBell(false)} className="block px-4 py-3 text-center text-sm font-semibold text-navy-900 hover:bg-paper">
                    عرض كل الطلبات الجديدة
                  </Link>
                </div>
              )}
            </div>
          </header>
          <main className="flex-1 px-4 py-8 md:px-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}

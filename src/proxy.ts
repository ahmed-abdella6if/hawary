import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const LOCALES = ["ar", "en"];

function preferredLocale(req: NextRequest) {
  const saved = req.cookies.get("NEXT_LOCALE")?.value;
  if (saved && LOCALES.includes(saved)) return saved;
  const accept = req.headers.get("accept-language")?.toLowerCase() ?? "";
  // Arabic-first: only switch to English if the browser prefers English and not Arabic.
  if (accept.startsWith("en") && !accept.includes("ar")) return "en";
  return "ar";
}

async function guardAdmin(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isLogin = req.nextUrl.pathname === "/admin/login";
  let res = NextResponse.next({ request: req });
  if (!url || !key) return isLogin ? res : NextResponse.redirect(new URL("/admin/login", req.url));

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (toSet, headers) => {
        toSet.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        toSet.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => res.headers.set(k, v));
      },
    },
  });

  // getUser() validates the JWT with Supabase Auth (do not trust getSession() on the server).
  const { data } = await supabase.auth.getUser();
  if (!data.user && !isLogin) {
    const to = new URL("/admin/login", req.url);
    to.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(to);
  }
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return guardAdmin(req);

  const first = pathname.split("/")[1];
  if (LOCALES.includes(first)) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = `/${preferredLocale(req)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    // everything except API routes, Next internals and files with an extension (images, icons, sitemap.xml, robots.txt…)
    "/((?!api|_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};

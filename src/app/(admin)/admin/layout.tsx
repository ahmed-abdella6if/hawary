import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Archivo } from "next/font/google";
import "../../globals.css";

const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-plex-arabic", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], weight: ["700", "900"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  title: { default: "لوحة التحكم | الهواري", template: "%s | لوحة تحكم الهواري" },
  robots: { index: false, follow: false },
  icons: { icon: "/icon.png" },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${plexArabic.variable} ${archivo.variable}`}>
      <body className="min-h-dvh bg-paper text-navy-900 antialiased">{children}</body>
    </html>
  );
}

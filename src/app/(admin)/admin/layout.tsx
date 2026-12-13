import type { Metadata } from "next";
import { Cairo, Tajawal } from "next/font/google";
import "../../globals.css";

const cairo = Cairo({ subsets: ["arabic", "latin"], weight: ["400", "600", "700", "800"], variable: "--font-cairo", display: "swap" });
const tajawal = Tajawal({ subsets: ["arabic", "latin"], weight: ["700", "800"], variable: "--font-tajawal", display: "swap" });

export const metadata: Metadata = {
  title: { default: "لوحة التحكم | الهواري", template: "%s | لوحة تحكم الهواري" },
  robots: { index: false, follow: false },
  icons: { icon: "/icon.png" },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${tajawal.variable}`}>
      <body className="min-h-dvh bg-paper text-navy-900 antialiased">{children}</body>
    </html>
  );
}

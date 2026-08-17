import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env["NEXT_PUBLIC_APP_URL"] ?? "http://localhost:3000"
  ),
  title: {
    template: `%s | ${process.env["NEXT_PUBLIC_APP_NAME"] ?? "Outdoor Store"}`,
    default: process.env["NEXT_PUBLIC_APP_NAME"] ?? "Outdoor Store",
  },
  description:
    "Kamp, trekking, dağcılık ve outdoor ekipmanları için güvenilir alışveriş platformu.",
  keywords: ["outdoor", "kamp", "trekking", "dağcılık", "ekipman", "doğa"],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: process.env["NEXT_PUBLIC_APP_NAME"] ?? "Outdoor Store",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={`${outfit.variable} ${inter.variable}`}>
      <head />
      <body>
        {/* Erişilebilirlik: klavye kullanıcıları için skip link */}
        <a href="#main-content" className="skip-link">
          Ana içeriğe geç
        </a>
        {children}
      </body>
    </html>
  );
}

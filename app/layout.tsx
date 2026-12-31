import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { BRAND_NAME, BRAND_TAGLINE, MAPS_URL } from "@/data/business";
import { RegisterServiceWorker } from "@/components/pwa";
import { SITE_URL } from "@/lib/site";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });

const siteUrl = SITE_URL;
const description =
  `${BRAND_NAME}: rental mobil lepas kunci atau dengan driver, antar jemput, dan tour & travel di Semarang.`;

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${BRAND_NAME} | Rental Mobil & Travel Semarang`, template: `%s | ${BRAND_NAME}` },
  description,
  // Alamat resmi tiap halaman: "./" mengikuti jalur halaman itu, tanpa parameter pencarian.
  alternates: { canonical: "./" },
  // Bukti kepemilikan untuk Google Search Console. Jangan dihapus, verifikasinya ikut hilang.
  verification: { google: "FNmsZsLGX0Vro3goakVTDQtZ8ZhynyqkK9c9VPDWw80" },
  appleWebApp: { capable: true, title: "Artha Berkah", statusBarStyle: "default" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: BRAND_NAME,
    // Judul dan deskripsi sengaja kosong: tiap halaman memakai miliknya sendiri saat dibagikan.
    url: "./",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: BRAND_NAME }],
  },
  twitter: { card: "summary_large_image" },
};

const businessSchema = {
  "@context": "https://schema.org",
  "@type": "AutoRental",
  name: BRAND_NAME,
  slogan: BRAND_TAGLINE,
  description,
  url: siteUrl,
  telephone: "+6281362218168",
  logo: `${siteUrl}/apple-icon.png`,
  image: `${siteUrl}/og.jpg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Jl. Sukun I No.46, Srondol Wetan, Banyumanik",
    addressLocality: "Semarang",
    addressRegion: "Jawa Tengah",
    postalCode: "50264",
    addressCountry: "ID",
  },
  geo: { "@type": "GeoCoordinates", latitude: -7.0642941, longitude: 110.4161471 },
  hasMap: MAPS_URL,
  openingHours: "Mo-Su 00:00-23:59",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" data-scroll-behavior="smooth" className={geist.variable}>
      <body>
        {/* Izin memasang bisa datang sebelum React siap, jadi ditangkap di sini. */}
        <script dangerouslySetInnerHTML={{ __html: 'addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.installEvent=e;dispatchEvent(new Event("install-siap"))});addEventListener("appinstalled",function(){window.installEvent=null;dispatchEvent(new Event("install-siap"))})' }} />
        {children}
        <RegisterServiceWorker />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessSchema) }} />
      </body>
    </html>
  );
}

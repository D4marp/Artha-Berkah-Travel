import type { MetadataRoute } from "next";
import { BRAND_NAME, BRAND_TAGLINE } from "@/data/business";

// Membuat website bisa dipasang di layar utama dan terbuka tanpa bilah alamat browser.
export default function manifest(): MetadataRoute.Manifest {
  const icons = [{ src: "/pwa/ikon-192.png", sizes: "192x192", type: "image/png" }];
  return {
    id: "/",
    name: BRAND_NAME,
    short_name: "Artha Berkah",
    description: `${BRAND_TAGLINE}. Rental mobil dan travel di Semarang.`,
    lang: "id",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    categories: ["travel"],
    icons: [
      ...icons,
      { src: "/pwa/ikon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/pwa/ikon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Lihat armada", url: "/armada", icons },
      { name: "Hubungi kami", url: "/kontak", icons },
    ],
    screenshots: [
      { src: "/pwa/layar-beranda.jpg", sizes: "720x1480", type: "image/jpeg", form_factor: "narrow", label: "Beranda" },
      { src: "/pwa/layar-armada.jpg", sizes: "720x1480", type: "image/jpeg", form_factor: "narrow", label: "Daftar mobil dan harga" },
    ],
  };
}

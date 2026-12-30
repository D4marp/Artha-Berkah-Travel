// Alamat situs untuk metadata, sitemap, dan robots. Isi NEXT_PUBLIC_SITE_URL setelah domain Artha Berkah aktif;
// sebelum itu dipakai alamat proyek dari Vercel.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");

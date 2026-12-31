import type { MetadataRoute } from "next";
import { getCars } from "@/lib/server/cars";
import { SITE_URL } from "@/lib/site";

const siteUrl = SITE_URL;

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cars = await getCars();
  const pages = ["", "/armada", "/layanan", "/tentang", "/faq", "/kontak", "/privasi"];
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...cars.map((c) => ({ url: `${siteUrl}/armada/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}

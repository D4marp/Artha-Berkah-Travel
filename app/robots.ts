import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const siteUrl = SITE_URL;

export default function robots(): MetadataRoute.Robots {
  return {
    // Halaman staf memakai noindex. Tidak ditulis di sini supaya alamatnya tidak diumumkan.
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

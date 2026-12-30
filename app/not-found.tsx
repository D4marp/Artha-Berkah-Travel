import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StatePage } from "@/components/state-page";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <StatePage title="Halaman tidak ditemukan" text="Alamatnya mungkin salah ketik atau halamannya sudah dipindahkan.">
        <Link className="btn btn-lg btn-primary" href="/">Ke beranda</Link>
        <Link className="btn btn-lg btn-outline" href="/armada">Lihat armada</Link>
      </StatePage>
      <SiteFooter />
    </>
  );
}

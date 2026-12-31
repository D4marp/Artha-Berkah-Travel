import type { Metadata } from "next";
import { PriceBoard } from "@/components/price-board";
import { PageMotion } from "@/components/motion";
import { PageHead } from "@/components/site-shell";
import { getCars } from "@/lib/server/cars";

export const revalidate = 300;
export const metadata: Metadata = { title: "Harga Sewa Mobil Semarang", description: "Daftar harga sewa mobil per hari di Semarang: city car, MPV, SUV, minibus, dan executive, lepas kunci atau dengan driver." };

export default async function ArmadaPage() {
  return (
    <PageMotion>
      <PageHead title="Pilih mobil Anda">Atur lama sewanya dan lihat totalnya sebelum memesan.</PageHead>
      <div className="wrap pb-16 md:pb-24"><PriceBoard cars={await getCars()} full /></div>
    </PageMotion>
  );
}

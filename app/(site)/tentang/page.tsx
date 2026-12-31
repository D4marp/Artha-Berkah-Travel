import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckCircleIcon } from "@/components/icons";
import { PageMotion } from "@/components/motion";
import { PageHead } from "@/components/site-shell";
import { BRAND_NAME } from "@/data/business";

export const metadata: Metadata = { title: "Tentang Kami", description: `${BRAND_NAME}, rental mobil dan travel dari Banyumanik, Semarang.` };

const promises = [
  ["Harga jelas sejak awal", "Total biaya disampaikan lewat WhatsApp sebelum Anda membayar."],
  ["Mobil sesuai pesanan", "Jenis mobil dan jadwal dikonfirmasi lebih dulu, bukan saat serah terima."],
  ["Mudah dihubungi", "Telepon dan WhatsApp aktif 24 jam, termasuk saat Anda sudah di jalan."],
];

export default function TentangPage() {
  return (
    <PageMotion>
      <PageHead title="Menyewa mobil seharusnya sederhana">{BRAND_NAME} adalah rental mobil dan travel dari Banyumanik, Semarang.</PageHead>
      <section className="wrap grid gap-10 pb-16 md:pb-24 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-20">
        <div className="tilt relative aspect-[4/3] overflow-hidden rounded-3xl bg-slate-100" data-tilt="6"><Image src="/fleet-mpv.jpg" alt="" fill preload sizes="(max-width: 1024px) 100vw, 620px" className="object-cover" /></div>
        <div>
          <h2 className="h2">Anda beri tahu tujuannya, kami siapkan mobilnya</h2>
          <ul className="mt-8 grid gap-6">{promises.map(([t, d]) => <li key={t} className="flex gap-4"><CheckCircleIcon className="size-6 text-brand-700" /><div><h3 className="text-lg">{t}</h3><p className="mt-1 leading-relaxed">{d}</p></div></li>)}</ul>
          <Link href="/armada" className="btn btn-lg btn-primary mt-8">Lihat armada</Link>
        </div>
      </section>
    </PageMotion>
  );
}

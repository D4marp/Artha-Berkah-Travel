import Image from "next/image";
import Link from "next/link";
import { ContactBand } from "@/components/contact-band";
import { PageIntro } from "@/components/page-intro";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { BRAND_NAME } from "@/data/business";

const promises = [
  ["Harga jelas sejak awal", "Total biaya disampaikan lewat WhatsApp sebelum Anda membayar."],
  ["Mobil sesuai pesanan", "Jenis mobil dan jadwal dikonfirmasi lebih dulu, bukan saat serah terima."],
  ["Mudah dihubungi", "Telepon dan WhatsApp aktif 24 jam, termasuk saat Anda sudah di jalan."],
];

export default function TentangPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageIntro title={`Tentang ${BRAND_NAME}`}>Rental mobil dan travel dari Banyumanik, Semarang.</PageIntro>
        <section className="section">
          <div className="wrap grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
              <Image src="/fleet-mpv.jpg" alt="MPV abu-abu di depan lobi" fill preload sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
            </div>
            <div>
              <h2 className="h-section">Menyewa mobil seharusnya sederhana</h2>
              <p className="mt-5 text-lg leading-relaxed text-slate-600">Anda memberi tahu tujuan dan tanggal, kami menyiapkan mobilnya. Pilihan mobil, harga, dan syarat dibahas langsung dengan tim kami lewat WhatsApp.</p>
              <Link href="/armada" className="btn btn-lg btn-primary mt-8">Lihat armada</Link>
            </div>
          </div>
        </section>
        <section className="section bg-slate-50">
          <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
            <h2 className="h-section">Yang bisa Anda harapkan</h2>
            <dl className="divide-y divide-slate-200 border-y border-slate-200">
              {promises.map(([title, text]) => (
                <div key={title} className="grid gap-1 py-6 sm:grid-cols-[1fr_1.4fr] sm:gap-8">
                  <dt className="text-lg font-semibold text-slate-900">{title}</dt>
                  <dd className="leading-relaxed text-slate-600">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        <ContactBand />
      </main>
      <SiteFooter />
    </>
  );
}

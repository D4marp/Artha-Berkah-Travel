import Link from "next/link";
import { FaqList } from "@/components/faq-list";
import { PageMotion } from "@/components/motion";
import { Hero } from "@/components/hero";
import { CarIcon, KeyIcon, WhatsAppIcon } from "@/components/icons";
import { PriceBoard } from "@/components/price-board";
import { TripList } from "@/components/trip-list";
import { faqGroups } from "@/data/faq";
import { getCars } from "@/lib/server/cars";

export const revalidate = 300;

const steps = [
  [CarIcon, "Pilih mobil", "Tentukan mobil dan lama sewa. Totalnya langsung terlihat."],
  [WhatsAppIcon, "Kirim lewat WhatsApp", "Kami pastikan unit, biaya, dan dokumen yang perlu disiapkan."],
  [KeyIcon, "Terima mobilnya", "Ambil di kantor, atau kami antar ke bandara, stasiun, atau hotel."],
] as const;
const topFaqs = [faqGroups[0].items[0], faqGroups[1].items[0], faqGroups[1].items[2], faqGroups[2].items[0], faqGroups[2].items[1]];

export default async function Home() {
  return (
    <PageMotion>
      <Hero />
      <section id="harga" className="overflow-x-clip"><div className="wrap py-16 md:py-24">
        <h2 className="h2 mb-6 md:mb-8">Pilih mobil Anda</h2>
        <PriceBoard cars={await getCars()} />
      </div></section>
      <TripList />
      <section className="wrap py-16 md:py-24">
        <h2 className="h2">Cara sewa</h2>
        <ol className="scene mt-8 grid gap-4 md:mt-10 md:grid-cols-3">
          {steps.map(([Icon, title, text]) => (
            <li key={title} className="reveal"><div className="tilt flex h-full gap-4 rounded-3xl border border-slate-200 bg-white p-6 hover:shadow-card md:block md:p-8" data-tilt="9">
              <span className="lift icon-tile bg-brand-700 text-white md:size-16"><Icon className="size-6 md:size-8" /></span>
              <div><h3 className="h3 md:mt-14 md:text-2xl">{title}</h3><p className="mt-1.5 max-w-sm leading-relaxed">{text}</p></div></div>
            </li>
          ))}
        </ol>
      </section>
      <section className="wrap grid gap-8 pb-16 md:pb-24 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
        <div><h2 className="h2">Pertanyaan umum</h2><Link href="/faq" className="link mt-2 inline-flex min-h-11 items-center">Lihat semua pertanyaan</Link></div>
        <FaqList items={topFaqs} />
      </section>
    </PageMotion>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ContactBand } from "@/components/contact-band";
import { FaqList } from "@/components/faq-list";
import { FleetBrowser } from "@/components/fleet-browser";
import { Estimator } from "@/components/home/estimator";
import { Hero } from "@/components/home/hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { faqGroups } from "@/data/faq";
import { services } from "@/data/services";

const topFaqs = [faqGroups[0].items[0], faqGroups[1].items[0], faqGroups[1].items[1], faqGroups[2].items[0], faqGroups[2].items[1]];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />

        <section id="armada" className="section">
          <div className="wrap">
            <h2 className="h-section mb-7">Pilih mobil Anda</h2>
            <FleetBrowser limit={6} />
          </div>
        </section>

        <section className="bg-brand-900 text-white lg:grid lg:grid-cols-2">
          <div className="relative min-h-72 lg:min-h-full">
            <Image src="/hero-presisi.jpg" alt="MPV di pelataran dengan pemandangan kota di belakangnya" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover object-[86%_center]" />
          </div>
          <div className="px-4 py-14 md:px-6 lg:max-w-[600px] lg:py-24 lg:pl-16">
            <h2 className="h-section text-white">Untuk perjalanan sehari sampai sebulan</h2>
            <dl className="mt-8 divide-y divide-white/15 border-y border-white/15">
              {services.slice(0, 4).map((s) => (
                <div key={s.title} className="grid gap-1 py-5 sm:grid-cols-[11rem_1fr] sm:gap-5">
                  <dt className="font-semibold">{s.title}</dt>
                  <dd className="leading-relaxed text-brand-100">{s.text}</dd>
                </div>
              ))}
            </dl>
            <Link href="/layanan" className="btn btn-light mt-8">Semua layanan</Link>
          </div>
        </section>

        <Estimator />

        <section className="section">
          <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
            <div>
              <h2 className="h-section">Sebelum Anda memesan</h2>
              <Link href="/faq" className="link mt-5">Semua pertanyaan</Link>
            </div>
            <FaqList items={topFaqs} />
          </div>
        </section>

        <ContactBand />
      </main>
      <SiteFooter />
    </>
  );
}

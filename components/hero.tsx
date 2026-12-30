import { BRAND_TAGLINE } from "@/data/business";
import { waLink } from "@/lib/rental";
import { ArrowIcon, WhatsAppIcon } from "./icons";
import { HeroVideo } from "./hero-video";

export function Hero() {
  return (
    <section className="mx-auto max-w-[1600px] px-2 md:px-4">
      <div className="relative flex h-[min(calc(100svh-170px),680px)] min-h-[460px] items-end overflow-hidden rounded-3xl bg-slate-900 lg:h-[min(calc(100svh-96px),760px)]">
        <HeroVideo />
        {/* Peredup supaya teks terbaca di atas video */}
        <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/25 to-black/10" aria-hidden />
        <div className="hero-text relative w-full p-6 md:p-12 lg:p-16">
          <p className="font-medium text-white/90">{BRAND_TAGLINE}</p>
          <h1 className="mt-3 max-w-4xl text-[2.75rem] leading-[1.02] tracking-[-0.045em] text-white sm:text-6xl lg:text-[5rem]">Sewa mobil di Semarang, siap jalan</h1>
          <div className="mt-7 flex flex-wrap gap-3">
            <a className="btn btn-lg btn-white max-lg:hidden" href={waLink("saya ingin sewa mobil. Mohon info unit yang tersedia.")} target="_blank" rel="noreferrer"><WhatsAppIcon className="size-5 text-[#25d366]" /> Pesan sekarang</a>
            <a className="btn btn-lg btn-glass max-lg:bg-white max-lg:text-slate-900" href="#harga">Pilih mobil <ArrowIcon /></a>
          </div>
        </div>
      </div>
    </section>
  );
}

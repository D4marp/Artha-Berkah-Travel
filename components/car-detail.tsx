"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { useState } from "react";
import { ModeSwitch } from "@/components/fleet-browser";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StatePage } from "@/components/state-page";
import { PHONE_DISPLAY, PHONE_HREF } from "@/data/business";
import { useCars } from "@/lib/cars-api";
import { carImage } from "@/lib/images";
import { dailyPrice, rp, waLink, type Mode } from "@/lib/rental";

export function CarDetail({ slug }: { slug: string }) {
  const { cars, live } = useCars();
  const [mode, setMode] = useState<Mode>("Lepas Kunci");
  const car = cars.find((item) => item.slug === slug);

  if (!car) {
    return (
      <>
        <SiteHeader />
        <StatePage title={live ? "Mobil tidak ditemukan" : "Memuat data mobil"} text={live ? "Unit ini sudah tidak ada di daftar kami." : undefined}>
          <Link className="btn btn-lg btn-primary" href="/armada">Lihat semua armada</Link>
        </StatePage>
        <SiteFooter />
      </>
    );
  }

  const driverIncluded = car.rentalType === "Dengan Sopir";
  const service = driverIncluded ? "Dengan Driver" : mode;
  const specs = [["Kategori", car.category], ["Kapasitas", `${car.seats} kursi`], ["Transmisi", car.transmission], ["Bahan bakar", car.fuel]];

  return (
    <>
      <SiteHeader />
      <main className="wrap pt-6 pb-20">
        <Link href="/armada" className="link py-2"><ArrowLeft className="size-4" aria-hidden /> Semua armada</Link>
        <div className="mt-4 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
              <Image {...carImage(car.image)} alt={car.name} fill preload sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" />
            </div>
            <p className="mt-3 text-sm text-slate-500">Foto ilustrasi. Warna dan tahun unit dikonfirmasi saat memesan.</p>
          </div>

          <aside className="self-start lg:sticky lg:top-24">
            <span className={`status ${car.available ? "green" : "gray"}`}><i />{car.available ? "Tersedia" : "Sedang terjadwal"}</span>
            <h1 className="mt-3 text-4xl font-bold tracking-[-0.03em]">{car.name}</h1>
            <p className="mt-5 text-3xl font-bold tracking-[-0.02em] text-slate-900 tabular-nums">{rp(dailyPrice(car, service))} <span className="text-base font-normal tracking-normal text-slate-500">per hari</span></p>
            <div className="mt-5">{driverIncluded ? <p className="text-slate-600">Harga sudah termasuk driver.</p> : <ModeSwitch value={mode} onChange={setMode} />}</div>
            <a className="btn btn-lg btn-primary mt-6 w-full" href={waLink(car.available ? `saya ingin sewa ${car.name} (${service}). Mohon info ketersediaan dan total biayanya.` : `kapan ${car.name} bisa dijadwalkan? Mohon info tanggal yang tersedia.`)} target="_blank" rel="noreferrer">{car.available ? "Pesan via WhatsApp" : "Tanya jadwal via WhatsApp"}</a>
            <a className="btn btn-lg btn-outline mt-3 w-full tabular-nums" href={PHONE_HREF}>Telepon {PHONE_DISPLAY}</a>
            <p className="mt-4 text-sm text-slate-500">Belum termasuk BBM, tol, dan parkir.</p>
          </aside>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <section>
            <h2 className="text-2xl font-bold tracking-[-0.02em]">Spesifikasi</h2>
            <dl className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
              {specs.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-3.5"><dt className="text-slate-600">{k}</dt><dd className="font-semibold text-slate-900">{v}</dd></div>)}
            </dl>
          </section>
          {car.features.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold tracking-[-0.02em]">Fasilitas</h2>
              <ul className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {car.features.map((f) => <li key={f} className="flex items-center gap-3 text-slate-800"><Check className="size-5 shrink-0 text-brand-600" aria-hidden />{f}</li>)}
              </ul>
            </section>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

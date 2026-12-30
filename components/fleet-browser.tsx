"use client";

import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { useState } from "react";
import type { Car } from "@/data/cars";
import { useCars } from "@/lib/cars-api";
import { carImage } from "@/lib/images";
import { dailyPrice, rp, typeGroups, waLink, type Mode } from "@/lib/rental";

export function ModeSwitch({ value, onChange }: { value: Mode; onChange: (m: Mode) => void }) {
  return (
    <div className="segment" role="radiogroup" aria-label="Jenis sewa">
      {(["Lepas Kunci", "Dengan Driver"] as Mode[]).map((m) => (
        <button key={m} type="button" role="radio" aria-checked={value === m} onClick={() => onChange(m)}>{m}</button>
      ))}
    </div>
  );
}

function CarCard({ car, mode, eager }: { car: Car; mode: Mode; eager: boolean }) {
  const message = car.available
    ? `saya ingin sewa ${car.name} (${mode}). Mohon info ketersediaan dan total biayanya.`
    : `kapan ${car.name} bisa dijadwalkan? Mohon info tanggal yang tersedia.`;
  return (
    <li className="reveal group flex flex-col">
      <Link href={`/armada/${car.slug}`} className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
        <Image {...carImage(car.image)} alt={car.name} fill loading={eager ? "eager" : "lazy"} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className={`object-cover transition-transform duration-500 group-hover:scale-[1.03] ${car.available ? "" : "opacity-60 grayscale"}`} />
        {!car.available && <span className="absolute top-3 left-3 rounded-md bg-slate-900 px-2.5 py-1 text-[13px] font-medium text-white">Sedang terjadwal</span>}
      </Link>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold tracking-[-0.01em]"><Link href={`/armada/${car.slug}`} className="hover:text-brand-700">{car.name}</Link></h3>
          <p className="mt-0.5 text-sm text-slate-600">{car.category}, {car.seats} kursi, {car.transmission}, {car.fuel}</p>
        </div>
        <p className="shrink-0 text-right"><strong className="block text-lg font-bold text-slate-900 tabular-nums">{rp(dailyPrice(car, mode))}</strong><span className="text-sm text-slate-500">per hari</span></p>
      </div>
      <a href={waLink(message)} target="_blank" rel="noreferrer" className={`btn mt-4 ${car.available ? "btn-primary" : "btn-outline"}`}>{car.available ? "Pesan via WhatsApp" : "Tanya jadwal"}</a>
    </li>
  );
}

// Dipakai di beranda (dengan `limit`) dan di halaman /armada (lengkap, dengan pencarian).
export function FleetBrowser({ limit }: { limit?: number }) {
  const { cars } = useCars();
  const [mode, setMode] = useState<Mode>("Lepas Kunci");
  const [type, setType] = useState(typeGroups[0].label);
  const [query, setQuery] = useState("");

  const group = typeGroups.find((g) => g.label === type) ?? typeGroups[0];
  // Unit "Dengan Sopir" tidak bisa disewa lepas kunci, jadi hanya tampil pada mode driver.
  const matches = cars
    .filter((c) => (mode === "Dengan Driver" || c.rentalType === "Lepas Kunci") && group.match(c.category) && `${c.name} ${c.category}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => Number(b.available) - Number(a.available) || a.price - b.price);
  const list = limit ? matches.slice(0, limit) : matches;

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <ModeSwitch value={mode} onChange={setMode} />
          <select value={type} onChange={(e) => setType(e.target.value)} className="field w-auto" aria-label="Tipe mobil">
            {typeGroups.map((g) => <option key={g.label}>{g.label}</option>)}
          </select>
        </div>
        {limit ? (
          <Link href="/armada" className="link">Lihat semua {cars.length} mobil</Link>
        ) : (
          <label className="relative lg:w-72">
            <Search className="pointer-events-none absolute top-3 left-3 size-5 text-slate-400" aria-hidden />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama mobil" aria-label="Cari nama mobil" className="field pl-10" />
          </label>
        )}
      </div>

      <p className="sr-only" role="status">{list.length} mobil ditampilkan</p>
      <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((car, i) => <CarCard key={car.slug} car={car} mode={mode} eager={!limit && i < 3} />)}
      </ul>
      {list.length === 0 && (
        <div className="rounded-xl bg-slate-50 px-6 py-14 text-center">
          <p className="text-lg font-semibold text-slate-900">Tidak ada mobil yang cocok</p>
          <p className="mt-1 text-slate-600">{mode === "Lepas Kunci" ? "Minibus dan mobil executive hanya tersedia dengan driver." : "Coba tipe atau kata kunci lain."}</p>
          <button type="button" className="btn btn-outline mt-5" onClick={() => { setMode("Dengan Driver"); setType(typeGroups[0].label); setQuery(""); }}>Tampilkan semua mobil</button>
        </div>
      )}
      <p className="mt-10 text-sm text-slate-500">Harga belum termasuk BBM, tol, dan parkir. Foto adalah ilustrasi; warna dan tahun unit dikonfirmasi saat memesan.</p>
    </>
  );
}

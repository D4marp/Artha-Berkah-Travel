"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition, addTransitionType, startTransition, useState } from "react";
import type { Car } from "@/data/cars";
import { carImage, isStockPhoto } from "@/lib/images";
import { rp, typeGroups } from "@/lib/rental";
import { BookingPanel, defaultPlan } from "./booking-panel";
import { CarSpecs } from "./car-specs";
import { FleetStage } from "./fleet-stage";
import { ArrowIcon, SearchIcon } from "./icons";

const onFilter = { filter: "row", default: "none" };

// Pemilih mobil: daftar di kiri, rencana sewa di kanan. Di ponsel rencana terbuka di dalam kartu yang dipilih.
export function PriceBoard({ cars, full = false }: { cars: Car[]; full?: boolean }) {
  const [type, setType] = useState(typeGroups[0].label);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [plan, setPlan] = useState(defaultPlan);

  const groups = typeGroups.filter((g) => cars.some((c) => g.match(c.category)));
  const group = groups.find((g) => g.label === type) ?? typeGroups[0];
  const matches = cars
    .filter((c) => group.match(c.category) && `${c.name} ${c.category}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => Number(b.available) - Number(a.available) || a.price - b.price);
  const list = full ? matches : matches.slice(0, 6);
  const active = list.find((c) => c.slug === picked) ?? list[0];

  // Daftar bergeser ke susunan baru, bukan berganti mendadak.
  const pickType = (label: string) => startTransition(() => { addTransitionType("filter"); setType(label); });

  return (
    <div>
      {!full && <FleetStage cars={cars} type={type} onPick={pickType} />}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0" role="group" aria-label="Tipe mobil">
          {groups.map((g) => <button key={g.label} type="button" aria-pressed={g === group} onClick={() => pickType(g.label)} className="chip">{g.label}</button>)}
        </div>
        {full && (
          <label className="relative lg:w-72"><SearchIcon className="pointer-events-none absolute top-3.5 left-4 size-5 text-slate-400" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama mobil" aria-label="Cari nama mobil" className="field rounded-full pl-11" /></label>
        )}
      </div>

      {!active ? (
        <div className="mt-6 rounded-3xl bg-slate-50 px-6 py-16 text-center">
          <p className="text-xl font-semibold text-slate-900">{cars.length ? "Tidak ada mobil yang cocok" : "Daftar mobil sedang disiapkan"}</p>
          <p className="mt-1">{cars.length ? "Coba kata kunci lain, atau tanya langsung lewat WhatsApp." : "Hubungi kami lewat WhatsApp untuk pilihan mobil."}</p>
          {cars.length > 0 && <button type="button" className="btn btn-outline mt-5" onClick={() => { setType(typeGroups[0].label); setQuery(""); }}>Tampilkan semua</button>}
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_clamp(350px,36vw,440px)]">
          <div>
            <ul className="grid gap-3">
              {list.map((car) => {
                const open = picked === car.slug;
                const chosen = car === active;
                return (
                  <ViewTransition key={car.slug} default="none" enter={onFilter} exit={onFilter} update={onFilter}>
                  <li className={`rounded-3xl border-2 bg-white transition-colors ${open ? "border-brand-700" : chosen ? "border-slate-200 lg:border-brand-700" : "border-slate-200 hover:border-slate-300"}`}>
                    <button type="button" aria-expanded={open} onClick={(e) => { const row = e.currentTarget; setPicked(open && !matchMedia("(min-width: 56.25rem)").matches ? null : car.slug); if (!open) requestAnimationFrame(() => requestAnimationFrame(() => { if (row.getBoundingClientRect().top < 80) row.scrollIntoView(); })); }} className="flex w-full items-center gap-4 rounded-3xl p-3 text-left md:gap-5">
                      <ViewTransition name={`car-${car.slug}`} share="car" default="none"><span className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-2xl bg-slate-100 md:w-36 lg:max-xl:w-28"><Image {...carImage(car.image)} alt="" fill sizes="144px" className={`object-cover ${car.available ? "" : "opacity-50 grayscale"}`} /></span></ViewTransition>
                      <span className="flex min-w-0 flex-1 flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-4">
                        <span>
                          <strong className="block text-lg leading-tight font-semibold tracking-[-0.02em] text-slate-900">{car.name}</strong>
                          {car.available ? <CarSpecs car={car} className="mt-2 max-md:hidden" /> : <span className="status gray mt-1.5">Sedang terjadwal</span>}
                          <span className="text-sm text-slate-500 md:hidden">{car.available && `${car.seats} kursi, ${car.transmission}`}</span>
                        </span>
                        <span className="shrink-0 md:pr-3 md:text-right">
                          <strong className="text-lg font-semibold tracking-[-0.02em] whitespace-nowrap text-slate-900 tabular-nums md:block md:text-xl lg:max-xl:text-lg">{rp(car.price)}</strong>
                          <span className="text-sm text-slate-500"><span className="md:hidden"> </span>{car.rentalType === "Lepas Kunci" ? "per hari" : "per hari, dengan driver"}</span>
                        </span>
                      </span>
                    </button>
                    {open && <div className="px-4 pt-2 pb-5 lg:hidden"><Link href={`/armada/${car.slug}`} className="link mb-2 inline-flex min-h-11 items-center gap-1">Lihat detail <ArrowIcon className="size-4" /></Link><BookingPanel car={car} plan={plan} onChange={setPlan} /></div>}
                  </li>
                  </ViewTransition>
                );
              })}
            </ul>
            {list.some((c) => isStockPhoto(c.image)) && <p className="mt-4 text-sm text-slate-500">Foto hanya ilustrasi, bukan unit yang disewakan.</p>}
            {!full && matches.length > list.length && <Link href="/armada" className="btn btn-lg btn-outline mt-5 w-full">Lihat semua {matches.length} mobil <ArrowIcon /></Link>}
          </div>
          <aside className="card sticky top-[88px] hidden overflow-hidden shadow-card lg:block" aria-label={`Rencana sewa ${active.name}`}>
            <div className="relative aspect-[16/8] bg-slate-100 [perspective:900px]"><Image key={active.slug} {...carImage(active.image)} alt={isStockPhoto(active.image) ? "" : active.name} fill sizes="440px" className="swing object-cover" /></div>
            <div className="p-6">
              <div className="mb-5 flex items-center justify-between gap-4">
                <p className="text-2xl font-semibold tracking-[-0.03em] text-slate-900">{active.name}</p>
                <Link href={`/armada/${active.slug}`} className="link shrink-0">Detail</Link>
              </div>
              <BookingPanel car={active} plan={plan} onChange={setPlan} />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

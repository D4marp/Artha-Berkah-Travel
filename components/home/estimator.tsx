"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { DRIVER_FEE_PER_DAY, deliveryOptions } from "@/data/business";
import { ModeSwitch } from "@/components/fleet-browser";
import { useCars } from "@/lib/cars-api";
import { rp, waLink, type Mode } from "@/lib/rental";

const MAX_DAYS = 30;

export function Estimator() {
  const { cars } = useCars();
  const available = cars.filter((c) => c.available);
  const [slug, setSlug] = useState("avanza-xenia");
  const [days, setDays] = useState(3);
  const [mode, setMode] = useState<Mode>("Lepas Kunci");
  const [delivery, setDelivery] = useState("kantor");

  const car = available.find((c) => c.slug === slug) ?? available[0];
  if (!car) return null;
  const place = deliveryOptions.find((d) => d.id === delivery) ?? deliveryOptions[0];
  const driverIncluded = car.rentalType === "Dengan Sopir";
  const base = car.price * days;
  const driver = mode === "Dengan Driver" && !driverIncluded ? DRIVER_FEE_PER_DAY * days : 0;
  const fee = place.fee ?? 0;
  const total = base + driver + fee;

  const message = `saya ingin sewa ${car.name} (${driverIncluded ? "Dengan Sopir" : mode}), ${days} hari, serah terima: ${place.label}. Estimasi ${rp(total)}${place.fee === null ? " (belum termasuk biaya antar)" : ""}.`;

  return (
    <section id="estimasi" className="section bg-slate-50">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <h2 className="h-section">Hitung biaya sewa Anda</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-slate-600">Harga akhir dikonfirmasi lewat WhatsApp sebelum Anda membayar.</p>

          <div className="mt-8 grid gap-5">
            <label><span className="label">Mobil</span>
              <select value={car.slug} onChange={(e) => setSlug(e.target.value)} className="field">
                {available.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </label>
            <label><span className="label">Serah terima</span>
              <select value={delivery} onChange={(e) => setDelivery(e.target.value)} className="field">
                {deliveryOptions.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
              </select>
            </label>
            <div className="flex flex-wrap gap-5">
              <div>
                <span className="label" id="durasi">Durasi</span>
                <div className="flex h-11 items-center rounded-lg border border-slate-300 bg-white" role="group" aria-labelledby="durasi">
                  <button type="button" className="grid size-11 place-items-center disabled:text-slate-300" aria-label="Kurangi satu hari" disabled={days <= 1} onClick={() => setDays(days - 1)}><Minus className="size-4" /></button>
                  <output className="w-16 text-center text-[15px] font-semibold text-slate-900 tabular-nums">{days} hari</output>
                  <button type="button" className="grid size-11 place-items-center disabled:text-slate-300" aria-label="Tambah satu hari" disabled={days >= MAX_DAYS} onClick={() => setDays(days + 1)}><Plus className="size-4" /></button>
                </div>
              </div>
              <div>
                <span className="label">Pengemudi</span>
                {driverIncluded ? <p className="flex h-11 items-center text-[15px] text-slate-700">Sudah termasuk driver</p> : <ModeSwitch value={mode} onChange={setMode} />}
              </div>
            </div>
          </div>
        </div>

        <div className="self-start rounded-xl border border-slate-200 bg-white p-6 md:p-8">
          <h3 className="text-lg font-bold">Rincian perkiraan</h3>
          <dl className="mt-5 space-y-4 text-[15px] tabular-nums">
            <div className="flex justify-between gap-4"><dt className="text-slate-600">{car.name}, {days} hari x {rp(car.price)}</dt><dd className="shrink-0 font-semibold text-slate-900">{rp(base)}</dd></div>
            {driver > 0 && <div className="flex justify-between gap-4"><dt className="text-slate-600">Driver, {days} hari x {rp(DRIVER_FEE_PER_DAY)}</dt><dd className="shrink-0 font-semibold text-slate-900">{rp(driver)}</dd></div>}
            <div className="flex justify-between gap-4"><dt className="text-slate-600">{place.label}</dt><dd className="shrink-0 font-semibold text-slate-900">{place.fee === null ? "Dikonfirmasi CS" : place.fee === 0 ? "Tanpa biaya" : rp(place.fee)}</dd></div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-slate-200 pt-5"><dt className="font-semibold text-slate-900">Perkiraan total</dt><dd className="text-3xl font-bold tracking-[-0.02em] text-slate-900">{rp(total)}</dd></div>
          </dl>
          <a href={waLink(message)} target="_blank" rel="noreferrer" className="btn btn-lg btn-primary mt-6 w-full">Kirim rincian ke WhatsApp</a>
          <p className="mt-4 text-sm text-slate-500">Belum termasuk BBM, tol, dan parkir{place.fee === null ? ", serta biaya antar" : ""}.</p>
        </div>
      </div>
    </section>
  );
}

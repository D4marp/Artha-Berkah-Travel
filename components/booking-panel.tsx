"use client";

import { useId } from "react";
import { DRIVER_FEE_PER_DAY, deliveryOptions } from "@/data/business";
import type { Car } from "@/data/cars";
import { rp, waLink, type Mode } from "@/lib/rental";
import { RollingNumber } from "./motion";
import { MinusIcon, PlusIcon, WhatsAppIcon } from "./icons";

export type Plan = { mode: Mode; start: string; days: number; place: string };
export const defaultPlan: Plan = { mode: "Lepas Kunci", start: "", days: 1, place: deliveryOptions[0].id };
const MAX_DAYS = 30;

const longDate = (iso: string) => new Date(`${iso}T00:00`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const today = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD menurut jam pengunjung

// Rencana sewa satu mobil: pilihan, rincian biaya, lalu kirim ke WhatsApp.
export function BookingPanel({ car, plan, onChange }: { car: Car; plan: Plan; onChange: (p: Plan) => void }) {
  const id = useId();
  const place = deliveryOptions.find((d) => d.id === plan.place) ?? deliveryOptions[0];
  const driverIncluded = car.rentalType === "Dengan Sopir";
  const mode: Mode = driverIncluded ? "Dengan Driver" : plan.mode;
  const base = car.price * plan.days;
  const driver = !driverIncluded && mode === "Dengan Driver" ? DRIVER_FEE_PER_DAY * plan.days : 0;
  const total = base + driver + (place.fee ?? 0);
  const from = plan.start ? ` mulai ${longDate(plan.start)}` : "";
  const message = car.available
    ? `saya ingin sewa ${car.name} (${mode}) selama ${plan.days} hari${from}, serah terima: ${place.label}. Perkiraan ${rp(total)}${place.fee === null ? ", belum termasuk biaya antar" : ""}. Apakah unitnya tersedia?`
    : `kapan ${car.name} bisa dijadwalkan? Saya butuh ${plan.days} hari${from} (${mode}).`;

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <span className="label">Pengemudi</span>
          {driverIncluded ? (
            <p className="flex h-12 items-center rounded-xl bg-slate-100 px-3 font-semibold text-slate-800">Termasuk driver</p>
          ) : (
            <div className="segment" role="radiogroup" aria-label="Pengemudi">
              {(["Lepas Kunci", "Dengan Driver"] as Mode[]).map((m) => <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => onChange({ ...plan, mode: m })}>{m === "Lepas Kunci" ? "Lepas kunci" : "Dengan driver"}</button>)}
            </div>
          )}
        </div>
        <label className="min-w-0">
          <span className="label">Tanggal mulai</span>
          <input type="date" className="field" value={plan.start} ref={(el) => { if (el) el.min = today(); }} onChange={(e) => onChange({ ...plan, start: e.target.value })} />
        </label>
        <div>
          <span className="label" id={`${id}-hari`}>Lama sewa</span>
          <div className="flex h-12 items-center justify-between rounded-xl border border-slate-300 bg-white" role="group" aria-labelledby={`${id}-hari`}>
            <button type="button" className="grid h-full w-12 place-items-center text-slate-700 hover:text-brand-700 disabled:text-slate-300" aria-label="Kurangi satu hari" disabled={plan.days <= 1} onClick={() => onChange({ ...plan, days: plan.days - 1 })}><MinusIcon /></button>
            <output className="font-semibold text-slate-900 tabular-nums">{plan.days} hari</output>
            <button type="button" className="grid h-full w-12 place-items-center text-slate-700 hover:text-brand-700 disabled:text-slate-300" aria-label="Tambah satu hari" disabled={plan.days >= MAX_DAYS} onClick={() => onChange({ ...plan, days: plan.days + 1 })}><PlusIcon /></button>
          </div>
        </div>
        <label className="min-w-0 sm:col-span-2">
          <span className="label">Serah terima mobil</span>
          <select className="field" value={place.id} onChange={(e) => onChange({ ...plan, place: e.target.value })}>
            {deliveryOptions.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select>
        </label>
      </div>
      <div className="mt-5 flex items-end justify-between gap-4 border-t border-slate-200 pt-5">
        <p className="text-sm leading-snug text-slate-600">Perkiraan total<br />{mode === "Dengan Driver" ? "termasuk driver" : "tanpa driver"}{place.fee === null && ", belum biaya antar"}</p>
        <p className="text-3xl font-semibold tracking-[-0.04em] whitespace-nowrap text-slate-900 tabular-nums" aria-live="polite"><RollingNumber value={rp(total)} /></p>
      </div>
      <a className="btn btn-lg btn-primary mt-4 w-full" href={waLink(message)} target="_blank" rel="noreferrer"><WhatsAppIcon /> {car.available ? "Pesan via WhatsApp" : "Tanya jadwal"}</a>
      <p className="mt-3 text-sm text-slate-500">Belum termasuk BBM, tol, dan parkir. Harga akhir dikonfirmasi sebelum Anda membayar.</p>
    </div>
  );
}

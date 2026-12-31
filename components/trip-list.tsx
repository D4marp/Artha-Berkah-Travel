"use client";

import { useState } from "react";
import { LAND, MAP_H, MAP_W, PLACES } from "@/data/central-java";
import { trips } from "@/data/trips";
import { waLink } from "@/lib/rental";
import { ArrowIcon } from "./icons";

// Dibulatkan supaya HTML dari server dan browser sama persis.
const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(2)}%`;
const at = ([x, y]: [number, number]) => ({ left: pct(x, MAP_W), top: pct(y, MAP_H) });
const LAYERS = 7;
// Garis lintang dan bujur tiap setengah derajat (109,5 BT dan 6,5 LS sebagai garis pertama).
const GRID = [80, 280, 480, 680, 880].map((x) => `M${x} 0V${MAP_H}`).join("") + [120, 320, 520, 720].map((y) => `M0 ${y}H${MAP_W}`).join("");

// Peta timbul Jawa Tengah dari garis pantai asli. Rute melengkung hanya menunjukkan arah, bukan jalur jalan.
export function TripList() {
  const [active, setActive] = useState(trips[trips.length - 1].city);
  const home = PLACES.Semarang;
  return (
    <section className="overflow-clip bg-slate-900 py-16 text-slate-300 md:py-24">
      <div className="wrap grid items-center gap-x-12 lg:grid-cols-[1fr_1.55fr]">
        <div className="relative z-10">
          <h2 className="h2 text-white">Perjalanan luar kota</h2>
          <p className="mt-3 max-w-xl text-lg">Berangkat dari Semarang, lepas kunci atau dengan driver. Kota lain juga bisa.</p>
          <ul className="mt-8 grid gap-1 max-lg:grid-cols-2 max-lg:gap-2">
            {trips.map((t) => (
              <li key={t.city}>
                <a href={waLink(`saya ingin sewa mobil dari Semarang ke ${t.city}. Mohon info biayanya.`)} target="_blank" rel="noreferrer" onPointerEnter={() => setActive(t.city)} onFocus={() => setActive(t.city)} className={`group flex items-center gap-x-4 rounded-2xl px-5 py-4 transition duration-300 max-lg:flex-wrap max-lg:bg-white/5 ${active === t.city ? "bg-white/10" : ""}`}>
                  <strong className="text-xl font-semibold tracking-[-0.03em] text-white md:text-2xl">{t.city}</strong>
                  <span className="tabular-nums max-lg:w-full lg:ml-auto">± {t.km} km</span>
                  <ArrowIcon className={`size-5 transition duration-300 group-hover:translate-x-1 max-lg:hidden ${active === t.city ? "text-white" : "text-slate-500"}`} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="map-scene" data-tilt="7" aria-hidden>
          <div className="map-plate" style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}>
            {Array.from({ length: LAYERS }, (_, i) => (
              <svg key={i} viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="absolute inset-0 size-full" style={{ transform: `translateZ(${i * 3}px)` }}>
                <path d={LAND} strokeWidth="2" className={i === LAYERS - 1 ? "fill-brand-600 stroke-brand-200" : "fill-brand-800 stroke-brand-800"} />
                {i === LAYERS - 1 && <><clipPath id="daratan"><path d={LAND} /></clipPath><path d={GRID} clipPath="url(#daratan)" className="fill-none stroke-white/15" strokeWidth="1.5" /></>}
              </svg>
            ))}
            {trips.map((t) => {
              const [dx, dy] = [PLACES[t.city][0] - home[0], PLACES[t.city][1] - home[1]];
              const width = Math.hypot(dx, dy);
              return (
                <svg key={t.city} viewBox="0 0 100 50" className={`map-arc ${active === t.city ? "is-active" : ""}`} style={{ left: at(home).left, bottom: pct(MAP_H - home[1], MAP_H), width: pct(width, MAP_W), "--angle": `${Math.atan2(dy, dx).toFixed(4)}rad`, "--w": (100 / width).toFixed(3), "--lean": t.city === "Yogyakarta" ? "-125deg" : "-58deg" } as React.CSSProperties}>
                  <path d="M0 50C20 -4 80 -4 100 50" pathLength="1" />
                </svg>
              );
            })}
            {["Semarang", ...trips.map((t) => t.city)].map((city) => (
              <span key={city} className="map-pin" style={at(PLACES[city])}>
                <span className={`rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap shadow-card transition duration-300 md:text-[15px] ${city === "Semarang" ? "bg-slate-950 text-white" : active === city ? "bg-white text-slate-900" : "bg-slate-700 text-white"} ${city === "Kudus" ? "ml-14" : ""}`}>{city}</span>
                <i className={city === "Jepara" ? "h-11!" : ""} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useRef } from "react";
import type { Car } from "@/data/cars";
import { rp, typeGroups } from "@/lib/rental";
import { ArrowIcon } from "./icons";

const classes = [
  { type: "SUV", image: "/fleet-suv.jpg" },
  { type: "MPV", image: "/fleet-mpv.jpg" },
  { type: "Minibus", image: "/fleet-van.jpg" },
];

// Panggung 3D: satu tipe di depan, dua lainnya menyerong di belakang. Memilih tipe sekaligus menyaring daftar di bawahnya.
export function FleetStage({ cars, type, onPick }: { cars: Car[]; type: string; onPick: (type: string) => void }) {
  const items = classes.flatMap((c) => {
    const match = typeGroups.find((g) => g.label === c.type)!.match;
    const list = cars.filter((car) => match(car.category));
    return list.length ? [{ ...c, count: list.length, from: Math.min(...list.map((x) => x.price)) }] : [];
  });
  const found = items.findIndex((c) => c.type === type);
  const last = useRef(Math.min(1, items.length - 1));
  if (found >= 0) last.current = found;
  const center = found >= 0 ? found : last.current;
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  if (items.length < 3) return null;

  const step = (by: number) => onPick(items[(center + by + items.length) % items.length].type);

  return (
    <div className="stage" role="group" aria-label="Pilih menurut tipe"
      onPointerDown={(e) => { startX.current = e.clientX; swiped.current = false; }}
      onPointerUp={(e) => {
        const dx = startX.current === null ? 0 : e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 40) { swiped.current = true; step(dx < 0 ? 1 : -1); }
      }}
      onPointerCancel={() => { startX.current = null; }}>
      {items.map((c, i) => {
        const d = ((i - center + 1 + items.length) % items.length) - 1;
        return (
          <button key={c.type} type="button" className="stage-card" style={{ "--p": d, "--a": Math.abs(d) } as React.CSSProperties} aria-pressed={type === c.type}
            onClick={() => { if (!swiped.current) onPick(c.type); swiped.current = false; }}>
            <Image src={c.image} alt="" fill draggable={false} sizes="(max-width: 768px) 80vw, 720px" className="object-cover" />
            <span className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
            <span className="caption absolute inset-x-0 bottom-0 p-5 text-left text-white md:p-8">
              <span className="block text-3xl font-semibold tracking-[-0.04em] md:text-5xl">{c.type}</span>
              <span className="mt-1.5 block text-[15px] text-white/90 md:text-lg">{c.count} pilihan, mulai {rp(c.from)} per hari</span>
            </span>
          </button>
        );
      })}
      <div className="absolute right-0 -top-14 hidden gap-2 sm:flex md:-top-[4.5rem]">
        <button type="button" className="icon-btn bg-slate-100 text-slate-900 hover:bg-slate-200" aria-label="Tipe sebelumnya" onClick={() => step(-1)}><ArrowIcon className="size-5 rotate-180" /></button>
        <button type="button" className="icon-btn bg-slate-100 text-slate-900 hover:bg-slate-200" aria-label="Tipe berikutnya" onClick={() => step(1)}><ArrowIcon /></button>
      </div>
    </div>
  );
}

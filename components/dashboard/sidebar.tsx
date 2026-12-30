"use client";

import Link from "next/link";
import { CarFront, ExternalLink, UsersRound, X } from "lucide-react";
import { Logo } from "@/components/logo";

export type DashboardSection = "armada" | "pengguna";

const item = "flex h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-medium text-brand-100 hover:bg-white/10 hover:text-white aria-[current=page]:bg-white/15 aria-[current=page]:text-white";

export function DashboardSidebar({ active, open, onClose, role }: { active: DashboardSection; open: boolean; onClose: () => void; role: string }) {
  return (
    <>
      <aside className={`fixed inset-y-0 left-0 z-50 w-60 flex-col bg-brand-900 p-3 lg:flex ${open ? "flex" : "hidden"}`}>
        <div className="flex h-12 items-center justify-between pl-1"><Logo inverse /></div>
        <nav className="mt-6 grid gap-1" aria-label="Dashboard">
          <Link className={item} aria-current={active === "armada" ? "page" : undefined} href="/dashboard" onClick={onClose}><CarFront className="size-5" aria-hidden /> Armada</Link>
          {role === "admin" && <Link className={item} aria-current={active === "pengguna" ? "page" : undefined} href="/dashboard/pengguna" onClick={onClose}><UsersRound className="size-5" aria-hidden /> Pengguna</Link>}
        </nav>
        <p className="mt-auto px-3 pb-3 text-sm leading-relaxed text-brand-200">Pesanan pelanggan masuk lewat WhatsApp.</p>
        <Link href="/" className={item}><ExternalLink className="size-5" aria-hidden /> Buka website</Link>
      </aside>
      {open && <button className="fixed inset-0 z-40 grid place-items-start justify-end bg-slate-950/50 p-4 text-white lg:hidden" onClick={onClose} aria-label="Tutup menu"><X /></button>}
    </>
  );
}

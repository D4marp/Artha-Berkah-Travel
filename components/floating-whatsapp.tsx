"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCars } from "@/lib/cars-api";
import { rp, waLink } from "@/lib/rental";

// Ponsel: bar bawah dengan harga termurah. Layar lebar: tombol mengambang.
export function FloatingWhatsApp() {
  const pathname = usePathname();
  const { cars } = useCars();
  if (["/dashboard", "/login", "/daftar"].some((p) => pathname.startsWith(p))) return null;
  const prices = cars.filter((c) => c.available).map((c) => c.price);
  const href = waLink("saya ingin tanya sewa mobil.");

  return (
    <>
      <div className="h-[76px] bg-brand-900 md:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 pt-3 md:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <p className="text-sm leading-tight text-slate-600">
          {prices.length > 0 ? <>Mulai dari<strong className="block text-base font-bold text-slate-900 tabular-nums">{rp(Math.min(...prices))}/hari</strong></> : "Rental mobil Semarang"}
        </p>
        <a href={href} target="_blank" rel="noreferrer" className="btn btn-primary h-12"><MessageCircle className="size-5" aria-hidden /> Chat WhatsApp</a>
      </div>
      <a href={href} target="_blank" rel="noreferrer" aria-label="Chat melalui WhatsApp" className="fixed right-6 bottom-6 z-30 hidden size-14 place-items-center rounded-full bg-brand-700 text-white shadow-lg ring-2 ring-white transition-colors hover:bg-brand-800 md:grid">
        <MessageCircle className="size-6" aria-hidden />
      </a>
    </>
  );
}

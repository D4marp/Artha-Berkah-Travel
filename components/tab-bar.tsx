"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { waLink } from "@/lib/rental";
import { BriefcaseIcon, CarIcon, HomeIcon, PinIcon, WhatsAppIcon } from "./icons";

const tabs = [
  ["/", "Beranda", HomeIcon],
  ["/armada", "Armada", CarIcon],
  ["/layanan", "Layanan", BriefcaseIcon],
  ["/kontak", "Kontak", PinIcon],
] as const;

// Navigasi bawah di ponsel, dengan tombol pesan di tengah.
export function TabBar() {
  const pathname = usePathname();
  const tab = ([href, label, Icon]: (typeof tabs)[number]) => {
    const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link key={href} href={href} aria-current={active ? "page" : undefined} className="group flex flex-col items-center justify-center gap-0.5 text-xs font-medium text-slate-500 aria-[current=page]:text-brand-700">
        <span className="grid h-7 w-14 place-items-center rounded-full transition-colors duration-200 group-aria-[current=page]:bg-brand-50 group-active:bg-slate-100"><Icon className="size-6" /></span>
        {label}
      </Link>
    );
  };
  return (
    <nav aria-label="Navigasi bawah" className="tab-bar fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white select-none lg:hidden">
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5">
        {tabs.slice(0, 2).map(tab)}
        <a href={waLink("saya ingin tanya sewa mobil.")} target="_blank" rel="noreferrer" className="flex flex-col items-center justify-end gap-1 pb-[7px] text-xs font-medium text-slate-900">
          <span className="absolute -top-5 grid size-14 place-items-center rounded-full bg-brand-700 text-white shadow-card ring-4 ring-white transition-transform active:scale-95"><WhatsAppIcon className="size-7" /></span>
          Pesan
        </a>
        {tabs.slice(2).map(tab)}
      </div>
    </nav>
  );
}

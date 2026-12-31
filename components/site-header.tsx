"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PHONE_DISPLAY, PHONE_HREF } from "@/data/business";
import { waLink } from "@/lib/rental";
import { CloseIcon, MenuIcon, PhoneIcon, WhatsAppIcon } from "./icons";
import { Logo } from "./logo";
import { InstallMenuItem } from "./pwa";

const links = [
  ["/armada", "Armada"],
  ["/layanan", "Layanan"],
  ["/tentang", "Tentang"],
  ["/faq", "FAQ"],
  ["/kontak", "Kontak"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="site-header sticky top-0 z-40 bg-white">
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Utama">
          {links.map(([href, label]) => (
            <Link href={href} key={href} aria-current={current(href)} className="rounded-full px-4 py-2 text-[15px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 aria-[current=page]:bg-slate-100 aria-[current=page]:text-slate-900">{label}</Link>
          ))}
        </nav>
        <a className="btn btn-primary hidden lg:inline-flex" href={waLink("saya ingin sewa mobil. Mohon info unit yang tersedia.")} target="_blank" rel="noreferrer"><WhatsAppIcon /> Pesan sekarang</a>
        <button className="grid size-11 place-items-center rounded-full bg-slate-100 text-slate-900 transition-colors hover:bg-slate-200 lg:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Tutup navigasi" : "Buka navigasi"} aria-expanded={open}>{open ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}</button>
      </div>
      {open && (
        <nav className="absolute inset-x-0 top-full h-[calc(100dvh-72px)] overflow-y-auto bg-white lg:hidden" aria-label="Utama">
          <div className="menu-items wrap flex flex-col gap-1 pt-2 pb-28">
            {links.map(([href, label]) => <Link href={href} onClick={() => setOpen(false)} key={href} aria-current={current(href)} className="rounded-2xl px-4 py-3.5 text-xl font-medium text-slate-900 aria-[current=page]:bg-slate-100">{label}</Link>)}
            <a className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-4 text-lg font-medium text-slate-900 tabular-nums" href={PHONE_HREF}><PhoneIcon className="size-5 text-brand-700" /> {PHONE_DISPLAY}</a>
            <InstallMenuItem onDone={() => setOpen(false)} />
          </div>
        </nav>
      )}
    </header>
  );
}

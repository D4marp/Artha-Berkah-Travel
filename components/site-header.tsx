"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { PHONE_DISPLAY, PHONE_HREF } from "@/data/business";
import { waLink } from "@/lib/rental";
import { Logo } from "./logo";

const links = [
  ["/armada", "Armada"],
  ["/layanan", "Layanan"],
  ["/tentang", "Tentang"],
  ["/faq", "FAQ"],
  ["/kontak", "Kontak"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const order = waLink("saya ingin sewa mobil. Mohon info unit yang tersedia.");

  return (
    <header className={`sticky top-0 z-40 border-b bg-white transition-colors ${scrolled || open ? "border-slate-200" : "border-transparent"}`}>
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Utama">
          {links.map(([href, label]) => (
            <Link href={href} key={href} aria-current={isActive(href) ? "page" : undefined} className="rounded-lg px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors hover:text-slate-900 aria-[current=page]:bg-brand-50 aria-[current=page]:text-brand-700">{label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-5 lg:flex">
          <a href={PHONE_HREF} className="hidden text-[15px] font-medium text-slate-700 tabular-nums hover:text-slate-900 xl:block">{PHONE_DISPLAY}</a>
          <a className="btn btn-primary" href={order} target="_blank" rel="noreferrer">Pesan via WhatsApp</a>
        </div>
        <button className="-mr-2 grid size-11 place-items-center rounded-lg text-slate-900 lg:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Tutup navigasi" : "Buka navigasi"} aria-expanded={open}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <nav className="absolute inset-x-0 top-full border-b border-slate-200 bg-white shadow-lg lg:hidden" aria-label="Utama">
          <div className="wrap pt-2 pb-5">
            {links.map(([href, label]) => <Link href={href} onClick={() => setOpen(false)} key={href} aria-current={isActive(href) ? "page" : undefined} className="block border-b border-slate-100 py-3.5 text-base font-medium text-slate-800 aria-[current=page]:text-brand-700">{label}</Link>)}
            <a className="btn btn-primary btn-lg mt-5 w-full" href={order} target="_blank" rel="noreferrer">Pesan via WhatsApp</a>
          </div>
        </nav>
      )}
    </header>
  );
}

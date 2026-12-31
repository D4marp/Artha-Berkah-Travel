"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PHONE_HREF } from "@/data/business";
import { waLink } from "@/lib/rental";
import { PhoneIcon, WhatsAppIcon } from "./icons";

// Bar tindakan di ponsel. Menyingkir saat tombol pesan lain ([data-cta]) terlihat, supaya tidak ada dua tombol yang sama.
export function ActionBar() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target);
      setHidden(seen.size > 0);
    });
    const watched = new Set<Element>();
    // Panel sewa dibuka dan ditutup, jadi daftar tombolnya disegarkan saat isi halaman berubah.
    const sync = () => {
      for (const el of watched) if (!el.isConnected) { io.unobserve(el); watched.delete(el); if (seen.delete(el)) setHidden(seen.size > 0); }
      for (const el of document.querySelectorAll("[data-cta]")) if (!watched.has(el)) { watched.add(el); io.observe(el); }
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [pathname]);
  return (
    <div inert={hidden} className={`action-bar fixed inset-x-0 bottom-0 z-50 flex gap-2 border-t border-slate-200 bg-white p-3 transition-transform duration-300 lg:hidden ${hidden ? "translate-y-full" : ""}`} style={{ paddingBottom: "max(.75rem, env(safe-area-inset-bottom))" }}>
      <a href={PHONE_HREF} aria-label="Telepon" className="btn btn-quiet size-13 px-0"><PhoneIcon /></a>
      <a href={waLink("saya ingin tanya sewa mobil.")} target="_blank" rel="noreferrer" className="btn btn-lg btn-primary flex-1"><WhatsAppIcon /> Pesan via WhatsApp</a>
    </div>
  );
}

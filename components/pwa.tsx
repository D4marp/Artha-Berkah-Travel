"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CloseIcon, InstallIcon, OfflineIcon, ShareIcon } from "./icons";

type InstallEvent = Event & { prompt: () => Promise<unknown>; userChoice: Promise<{ outcome: string }> };
type InstallWindow = Window & { installEvent?: InstallEvent | null };
const DISMISSED = "pasang-ditutup";

// Android dan Chrome memberi tombol pasang; iPhone hanya bisa lewat menu Bagikan.
const store = new EventTarget();
const changed = () => store.dispatchEvent(new Event("change"));
let asked = false;

function readMode(): "tombol" | "iphone" | "" {
  if (matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone) return "";
  if ((window as InstallWindow).installEvent) return "tombol";
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "iphone" : "";
}
function subscribe(fn: () => void) {
  store.addEventListener("change", fn);
  window.addEventListener("install-siap", fn);
  return () => { store.removeEventListener("change", fn); window.removeEventListener("install-siap", fn); };
}
const useInstallMode = () => useSyncExternalStore(subscribe, readMode, () => "" as const);

async function install() {
  const w = window as InstallWindow;
  if (!w.installEvent) { asked = true; changed(); return; }
  const event = w.installEvent;
  w.installEvent = null; // hanya boleh dipakai sekali
  await event.prompt();
  changed();
}

// Butir di menu ponsel.
export function InstallMenuItem({ onDone }: { onDone: () => void }) {
  if (!useInstallMode()) return null;
  return <button type="button" onClick={() => { onDone(); install(); }} className="mt-2 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-4 text-left text-lg font-medium text-slate-900"><InstallIcon className="size-5 text-brand-700" /> Pasang di layar utama</button>;
}

// Ajakan memasang, muncul setelah pengunjung menggulir dan tidak muncul lagi setelah ditutup.
export function InstallCard() {
  const mode = useInstallMode();
  const requested = useSyncExternalStore(subscribe, () => asked, () => false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    try { if (localStorage.getItem(DISMISSED)) return; } catch {}
    const onScroll = () => { if (scrollY > 900) { setScrolled(true); window.removeEventListener("scroll", onScroll); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!mode || !(scrolled || requested)) return null;
  const close = () => {
    asked = false;
    setScrolled(false);
    try { localStorage.setItem(DISMISSED, "1"); } catch {}
    changed();
  };
  return (
    <aside className="install-card fixed inset-x-3 z-40 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-card lg:hidden" aria-label="Pasang di layar utama">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/pwa/ikon-192.png" alt="" width={48} height={48} className="size-12 rounded-xl" />
      <p className="min-w-0 flex-1 text-sm leading-snug">
        <strong className="block text-[15px] font-semibold text-slate-900">{mode === "tombol" ? "Artha Berkah" : "Pasang di layar utama"}</strong>
        {mode === "tombol" ? "Pasang di layar utama" : <>Ketuk <ShareIcon className="inline size-4 align-[-3px] text-slate-900" /> Bagikan, lalu Tambah ke Layar Utama</>}
      </p>
      {mode === "tombol" && <button type="button" className="btn btn-primary px-4" onClick={() => { install(); close(); }}>Pasang</button>}
      <button type="button" className="icon-btn -mr-1" onClick={close} aria-label="Tutup"><CloseIcon /></button>
    </aside>
  );
}

const onlineChange = (fn: () => void) => {
  window.addEventListener("online", fn);
  window.addEventListener("offline", fn);
  return () => { window.removeEventListener("online", fn); window.removeEventListener("offline", fn); };
};

export function OfflineNotice() {
  const online = useSyncExternalStore(onlineChange, () => navigator.onLine, () => true);
  if (online) return null;
  return <p role="status" className="flex items-center justify-center gap-2 bg-slate-900 px-4 py-2.5 text-center text-sm font-medium text-white"><OfflineIcon className="size-4" /> Offline. Harga mungkin belum terbaru.</p>;
}

export function RegisterServiceWorker() {
  useEffect(() => {
    // Saat pengembangan simpanan berkas hanya menyembunyikan perubahan, jadi hanya aktif di produksi.
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => reg.active?.postMessage({ assets: performance.getEntriesByType("resource").map((r) => r.name) }))
      .catch(() => {});
  }, []);
  return null;
}

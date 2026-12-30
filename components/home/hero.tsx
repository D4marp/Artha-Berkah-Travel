"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BRAND_TAGLINE, HERO_POSTER, HERO_VIDEO } from "@/data/business";
import { waLink } from "@/lib/rental";

// Latar hero: foto selalu dimuat sebagai dasar (poster). Video hanya diputar bila ada,
// pengguna tidak meminta gerakan dikurangi, dan videonya benar-benar siap diputar.
function HeroBackdrop() {
  const [playVideo, setPlayVideo] = useState(false);
  const [ready, setReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!HERO_VIDEO) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Hemat data: lewati video untuk mode "Data Saver" atau koneksi 2G/3G.
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const slow = !!net && (net.saveData === true || ["slow-2g", "2g", "3g"].includes(net.effectiveType ?? ""));
    setPlayVideo(!reduceMotion && !slow);
  }, []);

  // Video bisa sudah siap sebelum pendengar peristiwa terpasang (mis. dari cache): periksa langsung.
  useEffect(() => {
    const v = videoRef.current;
    if (playVideo && v && v.readyState >= 3) setReady(true);
  }, [playVideo]);

  return (
    <div className="absolute inset-0 -z-10" aria-hidden>
      <Image src={HERO_VIDEO ? HERO_POSTER : "/hero-presisi.jpg"} alt="" fill preload sizes="100vw" className="object-cover object-center" />
      {HERO_VIDEO && playVideo && (
        <video
          ref={videoRef}
          className={`absolute inset-0 size-full object-cover object-center transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
          src={HERO_VIDEO}
          poster={HERO_POSTER}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onCanPlay={() => setReady(true)}
          onLoadedData={() => setReady(true)}
          onPlaying={() => setReady(true)}
          onError={() => setPlayVideo(false)}
        />
      )}
      {/* Penggelap agar teks putih tetap terbaca di atas video */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-slate-900">
      <HeroBackdrop />
      <div className="wrap flex min-h-[calc(100svh-150px)] flex-col justify-end pt-32 pb-12 md:min-h-[min(calc(100svh-72px),820px)] md:pb-16">
        <div className="hero-in flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div>
            <p className="mb-4 font-medium text-white">{BRAND_TAGLINE}</p>
            <h1 className="max-w-3xl text-[2.6rem] leading-[1.04] font-bold tracking-[-0.035em] text-white sm:text-6xl lg:text-7xl">Sewa mobil di Semarang, tepat waktu.</h1>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <a className="btn btn-lg btn-light" href={waLink("saya ingin sewa mobil. Mohon info unit yang tersedia.")} target="_blank" rel="noreferrer">Pesan via WhatsApp</a>
            <Link className="btn btn-lg btn-ghost-light" href="/#armada">Lihat armada</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

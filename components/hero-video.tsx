"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { HERO_POSTER, HERO_VIDEO } from "@/data/business";

// Poster selalu tampil lebih dulu. Video dilewati bila pengunjung meminta gerakan dikurangi atau hemat data.
export function HeroVideo() {
  const [play, setPlay] = useState(false);
  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const slow = net?.saveData || ["slow-2g", "2g", "3g"].includes(net?.effectiveType ?? "");
    setPlay(!!HERO_VIDEO && !slow && !matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return (
    <>
      <Image src={HERO_POSTER} alt="" fill preload sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
      {play && <video className="absolute inset-0 size-full object-cover" src={HERO_VIDEO!} poster={HERO_POSTER} autoPlay muted loop playsInline preload="metadata" onError={() => setPlay(false)} />}
    </>
  );
}

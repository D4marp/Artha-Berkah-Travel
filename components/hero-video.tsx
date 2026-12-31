"use client";

import { getImageProps } from "next/image";
import { useEffect, useState } from "react";
import { HERO_POSTER, HERO_POSTER_MOBILE, HERO_VIDEO, HERO_VIDEO_MOBILE } from "@/data/business";

// Layar tegak memakai potongan tegak; harus sama untuk gambar dan video.
const PORTRAIT = "(max-width: 640px) and (orientation: portrait)";
const common = { alt: "", sizes: "100vw", loading: "eager", fetchPriority: "high" } as const;
const wide = getImageProps({ ...common, src: HERO_POSTER, width: 1600, height: 900 }).props;
const tall = getImageProps({ ...common, src: HERO_POSTER_MOBILE, width: 720, height: 1200 }).props;

// Poster selalu tampil lebih dulu. Video dilewati bila pengunjung meminta gerakan dikurangi atau hemat data.
export function HeroVideo() {
  const [video, setVideo] = useState<string | null>(null);
  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const slow = net?.saveData || ["slow-2g", "2g", "3g"].includes(net?.effectiveType ?? "");
    if (slow || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setVideo(matchMedia(PORTRAIT).matches ? HERO_VIDEO_MOBILE : HERO_VIDEO);
  }, []);
  return (
    <>
      <picture>
        <source media={PORTRAIT} srcSet={tall.srcSet} sizes="100vw" />
        <img {...wide} alt="" className="absolute inset-0 size-full object-cover" />
      </picture>
      {video && <video className="absolute inset-0 size-full object-cover" src={video} autoPlay muted loop playsInline preload="metadata" onError={() => setVideo(null)} />}
    </>
  );
}

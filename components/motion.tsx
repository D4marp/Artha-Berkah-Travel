"use client";

import { ViewTransition, useEffect } from "react";

// Satu pendengar untuk semua elemen [data-tilt="derajat"]: posisi kursor menjadi --tx dan --ty, CSS yang menggerakkan.
// Hanya untuk mouse, dan mati bila pengunjung meminta gerakan dikurangi.
export function TiltEffect() {
  useEffect(() => {
    const allowed = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let current: HTMLElement | null = null;
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      current?.style.removeProperty("--tx");
      current?.style.removeProperty("--ty");
      current = null;
    };
    const move = (e: PointerEvent) => {
      if (!allowed.matches || e.pointerType !== "mouse") return;
      const el = (e.target as Element).closest?.<HTMLElement>("[data-tilt]") ?? null;
      if (el !== current) reset();
      if (!el) return;
      current = el;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const max = Number(el.dataset.tilt);
        const clamp = (n: number) => Math.max(-0.5, Math.min(0.5, n));
        el.style.setProperty("--tx", `${(-clamp((e.clientY - r.top) / r.height - 0.5) * 2 * max).toFixed(2)}deg`);
        el.style.setProperty("--ty", `${(clamp((e.clientX - r.left) / r.width - 0.5) * 2 * max).toFixed(2)}deg`);
      });
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      reset();
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", reset);
    };
  }, []);
  return null;
}

// Pembungkus isi halaman: halaman lama mundur, halaman baru datang dari depan.
export function PageMotion({ children }: { children: React.ReactNode }) {
  return <ViewTransition default="none" enter="page" exit="page"><div>{children}</div></ViewTransition>;
}

// Angka yang berputar per digit. Dihitung dari kanan supaya satuan tetap di tempatnya saat jumlah digit berubah.
export function RollingNumber({ value }: { value: string }) {
  const chars = [...value];
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="inline-flex leading-none whitespace-pre">
        {chars.map((c, i) => /\d/.test(c)
          ? <span key={chars.length - i} className="digit"><span style={{ "--d": Number(c) } as React.CSSProperties}>{"0123456789".split("").map((n) => <span key={n}>{n}</span>)}</span></span>
          : <span key={chars.length - i}>{c}</span>)}
      </span>
    </>
  );
}

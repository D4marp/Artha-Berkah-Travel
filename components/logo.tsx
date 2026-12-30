import Link from "next/link";
import { BRAND_NAME } from "@/data/business";

// Lambang: huruf A yang dibentuk dari jalan dengan marka kuning. Sama dengan app/icon.svg.
export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center gap-2.5" aria-label={`${BRAND_NAME}, ke beranda`}>
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden>
        <rect width="40" height="40" rx="9" className={inverse ? "fill-white" : "fill-brand-700"} />
        <path d="M16.2 8h7.6L33 32h-8.2l-1.5-4.6h-6.6L15.2 32H7z" className={inverse ? "fill-brand-800" : "fill-white"} />
        <path d="M19.1 12h1.8l.5 4h-2.8zM18.3 19h3.4l.7 5h-4.8z" className="fill-sun" />
      </svg>
      <span className={`text-[17px] font-bold tracking-[-0.02em] whitespace-nowrap ${inverse ? "text-white" : "text-slate-900"}`}>{BRAND_NAME}</span>
    </Link>
  );
}

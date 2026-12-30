import Link from "next/link";
import { BRAND_NAME } from "@/data/business";

// Lambang: huruf A dari dua bidang yang saling melewati, dengan jalan menuju cakrawala.
// Berkas master (SVG dan PNG) ada di design/artha-berkah.
export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center gap-2.5" aria-label={`${BRAND_NAME}, ke beranda`}>
      <svg viewBox="4 8 92 84" className="h-8 w-auto shrink-0" aria-hidden>
        <path d="M38 8H60L26 92H4zM64 12.94L96 92H74L53 40.11z" className={inverse ? "fill-white" : "fill-brand-700"} />
        <path d="M50 47.53L68 92H32z" className="fill-sun" />
      </svg>
      <span className={`text-[18px] font-extrabold tracking-[-0.01em] whitespace-nowrap ${inverse ? "text-white" : "text-slate-900"}`}>
        Artha Berkah <span className="font-medium">Travel</span>
      </span>
    </Link>
  );
}

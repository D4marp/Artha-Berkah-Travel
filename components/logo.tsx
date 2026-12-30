import Link from "next/link";
import { BRAND_NAME } from "@/data/business";

// Berkas master (SVG dan PNG) ada di design/artha-berkah.
export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link href="/" className="inline-block shrink-0" aria-label={`${BRAND_NAME}, ke beranda`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={inverse ? "/logo-putih.svg" : "/logo.svg"} alt="" width={222} height={32} className="h-8 w-auto" />
    </Link>
  );
}

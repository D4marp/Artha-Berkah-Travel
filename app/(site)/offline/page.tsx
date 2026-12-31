import type { Metadata } from "next";
import Link from "next/link";
import { PhoneIcon } from "@/components/icons";
import { StatePage } from "@/components/state-page";
import { PHONE_DISPLAY, PHONE_HREF } from "@/data/business";

export const metadata: Metadata = { title: "Tidak ada koneksi", robots: { index: false } };

export default function OfflinePage() {
  return (
    <StatePage title="Tidak ada koneksi" text="Halaman ini belum tersimpan di perangkat Anda. Sambungkan internet lalu coba lagi, atau telepon kami.">
      <a className="btn btn-lg btn-primary" href={PHONE_HREF}><PhoneIcon /> {PHONE_DISPLAY}</a>
      <Link className="btn btn-lg btn-outline" href="/armada">Lihat armada</Link>
    </StatePage>
  );
}

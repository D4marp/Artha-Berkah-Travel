"use client";

import { StatePage } from "@/components/state-page";
import { waLink } from "@/lib/rental";

export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <StatePage title="Halaman gagal dimuat" text="Silakan coba lagi. Jika masih gagal, pesan langsung lewat WhatsApp.">
      <button className="btn btn-lg btn-primary" onClick={() => retry()}>Coba lagi</button>
      <a className="btn btn-lg btn-outline" href={waLink("situsnya gagal dimuat, saya ingin sewa mobil.")} target="_blank" rel="noreferrer">Buka WhatsApp</a>
    </StatePage>
  );
}

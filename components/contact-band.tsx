import { PHONE_DISPLAY, PHONE_HREF } from "@/data/business";
import { waLink } from "@/lib/rental";

export function ContactBand() {
  return (
    <section className="bg-brand-700">
      <div className="wrap flex flex-col gap-7 py-14 md:flex-row md:items-center md:justify-between md:py-16">
        <h2 className="h-section max-w-xl text-white">Sudah punya tanggal dan tujuan? Kirim ke kami.</h2>
        <div className="flex flex-wrap gap-3">
          <a className="btn btn-lg btn-light" href={waLink("saya ingin konsultasi rencana perjalanan.")} target="_blank" rel="noreferrer">Chat WhatsApp</a>
          <a className="btn btn-lg btn-ghost-light tabular-nums" href={PHONE_HREF}>{PHONE_DISPLAY}</a>
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { PageMotion } from "@/components/motion";
import { PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/icons";
import { PageHead } from "@/components/site-shell";
import { ADDRESS_LINES, BRAND_NAME, MAPS_EMBED_URL, MAPS_URL, PHONE_DISPLAY, PHONE_HREF } from "@/data/business";
import { waLink } from "@/lib/rental";

export const metadata: Metadata = { title: "Kontak & Lokasi", description: `Hubungi ${BRAND_NAME} lewat WhatsApp atau telepon, 24 jam. ${ADDRESS_LINES.join(", ")}.` };

export default function KontakPage() {
  return (
    <PageMotion>
      <PageHead title="Kontak">Paling cepat lewat WhatsApp. Telepon juga aktif 24 jam, setiap hari.</PageHead>
      <section className="wrap grid items-start gap-6 pb-16 md:pb-24 lg:grid-cols-2">
        <div className="grid gap-4">
          <a className="card flex items-center gap-4 p-5 transition hover:shadow-card md:p-6" href={waLink("saya ingin tanya sewa mobil.")} target="_blank" rel="noreferrer"><span className="icon-tile"><WhatsAppIcon className="size-6" /></span><span>WhatsApp<strong className="block text-xl font-semibold tracking-[-0.02em] text-slate-900 tabular-nums">{PHONE_DISPLAY}</strong></span></a>
          <a className="card flex items-center gap-4 p-5 transition hover:shadow-card md:p-6" href={PHONE_HREF}><span className="icon-tile"><PhoneIcon className="size-6" /></span><span>Telepon<strong className="block text-xl font-semibold tracking-[-0.02em] text-slate-900 tabular-nums">{PHONE_DISPLAY}</strong></span></a>
          <div className="card overflow-hidden">
            <a className="flex items-center gap-4 p-5 hover:bg-slate-50 md:p-6" href={MAPS_URL} target="_blank" rel="noreferrer"><span className="icon-tile"><PinIcon className="size-6" /></span><span>Kantor<strong className="block text-lg leading-snug font-semibold text-slate-900">{ADDRESS_LINES.join(", ")}</strong></span></a>
            <iframe className="block h-72 w-full border-0 bg-slate-100" title={`Lokasi kantor ${BRAND_NAME} di Google Maps`} src={MAPS_EMBED_URL} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          </div>
        </div>
        <ContactForm />
      </section>
    </PageMotion>
  );
}

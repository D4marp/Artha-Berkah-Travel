import { ContactBand } from "@/components/contact-band";
import { PageIntro } from "@/components/page-intro";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { services } from "@/data/services";
import { waLink } from "@/lib/rental";

export default function LayananPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageIntro title="Layanan">Sampaikan tujuan, tanggal, dan jumlah penumpang. Kami bantu pilihkan mobil dan jenis sewanya.</PageIntro>
        <div className="wrap py-8 md:py-14">
          <ul className="divide-y divide-slate-200">
            {services.map((s) => (
              <li key={s.title} className="grid gap-3 py-8 md:grid-cols-[1fr_1.4fr_auto] md:items-center md:gap-10">
                <h2 className="text-2xl font-bold tracking-[-0.02em]">{s.title}</h2>
                <p className="max-w-xl leading-relaxed text-slate-600">{s.text}</p>
                <a className="btn btn-outline justify-self-start" href={waLink(`saya tertarik dengan layanan ${s.title.toLowerCase()}. Mohon infonya.`)} target="_blank" rel="noreferrer" aria-label={`Tanya layanan ${s.title} via WhatsApp`}>Tanya via WhatsApp</a>
              </li>
            ))}
          </ul>
        </div>
        <ContactBand />
      </main>
      <SiteFooter />
    </>
  );
}

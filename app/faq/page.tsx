import { ContactBand } from "@/components/contact-band";
import { FaqList } from "@/components/faq-list";
import { PageIntro } from "@/components/page-intro";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { faqGroups } from "@/data/faq";

export default function FaqPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageIntro title="Pertanyaan umum">Syarat sewa, pembayaran, dan pengantaran mobil.</PageIntro>
        <div className="wrap py-6 md:py-10">
          {faqGroups.map((g) => (
            <section key={g.id} id={g.id} className="grid gap-5 py-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
              <h2 className="text-2xl font-bold tracking-[-0.02em]">{g.title}</h2>
              <FaqList items={g.items} />
            </section>
          ))}
        </div>
        <ContactBand />
      </main>
      <SiteFooter />
    </>
  );
}

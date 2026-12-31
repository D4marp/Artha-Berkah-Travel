import type { Metadata } from "next";
import { FaqList } from "@/components/faq-list";
import { PageMotion } from "@/components/motion";
import { PageHead } from "@/components/site-shell";
import { faqGroups } from "@/data/faq";

export const metadata: Metadata = { title: "Pertanyaan Umum", description: "Syarat sewa mobil, pembayaran, deposit, pengantaran, dan perjalanan luar kota." };

export default function FaqPage() {
  return (
    <PageMotion>
      <PageHead title="Pertanyaan umum" />
      <div className="wrap grid gap-14 pb-16 md:pb-24">
        {faqGroups.map((g) => <section key={g.id} id={g.id} className="grid gap-6 lg:grid-cols-[1fr_1.7fr] lg:gap-16"><h2 className="h3 lg:pt-4">{g.title}</h2><FaqList items={g.items} /></section>)}
      </div>
    </PageMotion>
  );
}

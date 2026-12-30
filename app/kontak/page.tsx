"use client";

import { FormEvent } from "react";
import { PageIntro } from "@/components/page-intro";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ADDRESS_LINES, BRAND_NAME, MAPS_EMBED_URL, MAPS_URL, PHONE_DISPLAY, PHONE_HREF } from "@/data/business";
import { waLink } from "@/lib/rental";

export default function KontakPage() {
  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    window.open(waLink(`saya ${data.get("name")}. ${data.get("message")}`), "_blank", "noopener");
  }

  return (
    <>
      <SiteHeader />
      <main>
        <PageIntro title="Kontak">Cara tercepat adalah WhatsApp. Telepon juga aktif 24 jam.</PageIntro>
        <section className="section">
          <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
            <dl className="divide-y divide-slate-200 border-y border-slate-200 self-start">
              <div className="py-6"><dt className="text-slate-500">Telepon</dt><dd className="mt-1 text-2xl font-bold tracking-[-0.02em] text-slate-900 tabular-nums"><a className="hover:text-brand-700" href={PHONE_HREF}>{PHONE_DISPLAY}</a></dd></div>
              <div className="py-6"><dt className="text-slate-500">Jam layanan</dt><dd className="mt-1 text-lg font-semibold text-slate-900">24 jam, setiap hari</dd></div>
              <div className="py-6"><dt className="text-slate-500">Kantor</dt><dd className="mt-1 text-lg font-semibold text-slate-900">{ADDRESS_LINES[0]}<br />{ADDRESS_LINES[1]}</dd><dd className="mt-3"><a className="link" href={MAPS_URL} target="_blank" rel="noreferrer">Buka di Google Maps</a></dd></div>
            </dl>
            <form onSubmit={send} className="grid gap-5">
              <h2 className="text-2xl font-bold tracking-[-0.02em]">Tulis pesan</h2>
              <label><span className="label">Nama</span><input className="field" name="name" autoComplete="name" required /></label>
              <label><span className="label">Rencana perjalanan</span><textarea className="field" name="message" rows={5} required placeholder="Tujuan, tanggal, dan jumlah penumpang" /></label>
              <button className="btn btn-lg btn-primary justify-self-start">Lanjutkan di WhatsApp</button>
            </form>
          </div>
        </section>
        <iframe className="block h-[420px] w-full border-0 bg-slate-100" title={`Lokasi kantor ${BRAND_NAME} di Google Maps`} src={MAPS_EMBED_URL} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      </main>
      <SiteFooter />
    </>
  );
}

"use client";

import type { FormEvent } from "react";
import { waLink } from "@/lib/rental";
import { WhatsAppIcon } from "./icons";

export function ContactForm() {
  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    window.open(waLink(`saya ${data.get("name")}. ${data.get("message")}`), "_blank", "noopener");
  }
  return (
    <form onSubmit={send} className="card grid gap-5 p-6 shadow-card md:p-8">
      <h2 className="h3">Tulis rencana Anda</h2>
      <label><span className="label">Nama</span><input className="field" name="name" autoComplete="name" required /></label>
      <label><span className="label">Tujuan, tanggal, dan jumlah penumpang</span><textarea className="field" name="message" rows={5} required /></label>
      <button data-cta className="btn btn-lg btn-primary"><WhatsAppIcon /> Lanjutkan di WhatsApp</button>
    </form>
  );
}

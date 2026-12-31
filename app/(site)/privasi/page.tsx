import type { Metadata } from "next";
import { PageMotion } from "@/components/motion";
import { PageHead } from "@/components/site-shell";
import { BRAND_NAME, PHONE_DISPLAY } from "@/data/business";

export const metadata: Metadata = { title: "Privasi", description: `Data apa yang dipakai website ${BRAND_NAME} dan untuk apa.` };

// Harus sesuai dengan cara kerja website. Perbarui bila menambah analitik, formulir, atau layanan lain.
const sections = [
  ["Saat Anda memesan", "Rencana sewa dan isi formulir kontak yang Anda isi di website tidak langsung tersimpan. Keduanya disusun menjadi pesan yang Anda kirim sendiri lewat WhatsApp, lalu berlaku kebijakan privasi WhatsApp."],
  ["Setelah booking disepakati", "Kami mencatat nama, nomor WhatsApp, jadwal, rute, dan pembayaran Anda di catatan internal untuk menjalankan sewa dan pembukuan. Hanya pengelola dan staf kami yang bisa membukanya."],
  ["Dokumen sewa", "KTP, SIM, atau dokumen lain tidak pernah diminta lewat website. Keperluan dokumen dibicarakan langsung dengan kami saat pemesanan."],
  ["Yang tersimpan di perangkat Anda", "Salinan halaman agar website tetap terbuka saat tidak ada koneksi, dan catatan bila Anda menutup ajakan pemasangan. Anda bisa menghapusnya lewat pengaturan browser."],
  ["Layanan lain", "Website ini berjalan di Vercel dan Supabase, yang memproses data teknis seperti alamat IP untuk menjalankan dan mengamankannya. Peta di halaman Kontak dimuat dari Google Maps. Website ini tidak memasang iklan atau pelacak."],
  ["Akun staf", "Nama dan akun staf disimpan untuk masuk ke dashboard. Alamat IP pada percobaan masuk dicatat sementara untuk membatasi percobaan yang berlebihan."],
];

export default function PrivasiPage() {
  return (
    <PageMotion>
      <PageHead title="Privasi">Penjelasan singkat tentang data yang dipakai website ini.</PageHead>
      <div className="wrap grid max-w-[1240px] gap-10 pb-16 md:pb-24">
        {sections.map(([title, text]) => <section key={title} className="grid gap-2 border-t border-slate-200 pt-6 lg:grid-cols-[1fr_1.7fr] lg:gap-16"><h2 className="h3">{title}</h2><p className="max-w-2xl leading-relaxed">{text}</p></section>)}
        <p className="border-t border-slate-200 pt-6">Ada pertanyaan soal data Anda? Hubungi kami di {PHONE_DISPLAY}.</p>
      </div>
    </PageMotion>
  );
}

import type { Metadata } from "next";
import { ArrowIcon, BriefcaseIcon, CalendarIcon, CarIcon, FlightIcon, GroupsIcon } from "@/components/icons";
import { PageMotion } from "@/components/motion";
import { PageHead } from "@/components/site-shell";
import { TripList } from "@/components/trip-list";
import { waLink } from "@/lib/rental";

export const metadata: Metadata = { title: "Layanan", description: "Sewa mobil harian dan bulanan, antar jemput bandara dan stasiun, wisata, dan perjalanan luar kota dari Semarang." };

const services = [
  [CarIcon, "Sewa harian", "Lepas kunci atau dengan driver, untuk kegiatan dalam kota, acara keluarga, atau kebutuhan mendadak."],
  [FlightIcon, "Antar jemput", "Dari dan ke Bandara Ahmad Yani, Stasiun Tawang, Stasiun Poncol, hotel, atau alamat Anda."],
  [GroupsIcon, "Wisata dan rombongan", "Minibus untuk wisata, gathering kantor, atau perjalanan keluarga besar."],
  [BriefcaseIcon, "Perjalanan bisnis", "MPV dan mobil executive dengan driver untuk kunjungan kerja dan menjemput tamu."],
  [CalendarIcon, "Sewa bulanan", "Sewa jangka panjang untuk perusahaan atau proyek. Harga disusun sesuai kebutuhan."],
] as const;

export default function LayananPage() {
  return (
    <PageMotion>
      <PageHead title="Layanan">Sampaikan tujuan, tanggal, dan jumlah penumpang. Kami bantu pilihkan mobilnya.</PageHead>
      <ul className="scene wrap grid gap-4 pb-16 md:pb-24 lg:grid-cols-6">
        {services.map(([Icon, title, text], i) => (
          <li key={title} className={`reveal ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"}`}>
            <a data-tilt="7" className="tilt group card flex h-full flex-col p-6 hover:shadow-card md:p-8" href={waLink(`saya ingin tanya layanan ${title.toLowerCase()}.`)} target="_blank" rel="noreferrer">
              <span className="lift icon-tile"><Icon className="size-6" /></span>
              <h2 className="mt-8 text-2xl tracking-[-0.03em]">{title}</h2>
              <p className="mt-2 mb-6 max-w-lg leading-relaxed">{text}</p>
              <span className="mt-auto inline-flex items-center gap-1.5 font-medium text-brand-700">Tanya layanan ini <ArrowIcon className="size-5 transition-transform group-hover:translate-x-1" /></span>
            </a>
          </li>
        ))}
      </ul>
      <TripList />
      <div className="h-16 md:h-24" />
    </PageMotion>
  );
}

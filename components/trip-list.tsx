import { trips } from "@/data/trips";
import { waLink } from "@/lib/rental";
import { ArrowIcon, PinIcon } from "./icons";

export function TripList() {
  return (
    <section className="bg-slate-50 py-16 md:py-24">
      <div className="wrap">
        <h2 className="h2">Perjalanan luar kota</h2>
        <p className="mt-3 max-w-xl text-lg">Berangkat dari Semarang, lepas kunci atau dengan driver. Kota lain juga bisa.</p>
        <ul className="mt-8 grid grid-cols-2 gap-3 md:mt-10 md:gap-4 lg:grid-cols-4">
          {trips.map((t) => (
            <li key={t.city}>
              <a href={waLink(`saya ingin sewa mobil dari Semarang ke ${t.city}. Mohon info biayanya.`)} target="_blank" rel="noreferrer" className="group card flex h-full flex-col p-5 transition hover:-translate-y-1 hover:shadow-card md:p-6">
                <span className="flex items-center justify-between"><span className="icon-tile"><PinIcon className="size-6" /></span><ArrowIcon className="size-5 text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-700" /></span>
                <strong className="mt-8 text-xl font-semibold tracking-[-0.03em] text-slate-900 md:mt-12 md:text-2xl">{t.city}</strong>
                <span className="mt-1">± {t.km} km</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

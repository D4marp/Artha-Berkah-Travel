import Link from "next/link";
import { ADDRESS_LINES, BRAND_NAME, BRAND_TAGLINE, HERO_VIDEO, HERO_VIDEO_CREDIT, MAPS_URL, PHONE_DISPLAY, PHONE_HREF } from "@/data/business";
import { waLink } from "@/lib/rental";
import { PhoneIcon, WhatsAppIcon } from "./icons";
import { Logo } from "./logo";

const item = "flex min-h-11 w-fit items-center lg:min-h-9 text-slate-600 hover:text-slate-900";
const head = "mb-2 font-medium text-slate-900";

export function SiteFooter() {
  return (
    <footer>
      <div className="scene wrap pb-16 md:pb-20">
        <div className="reveal flex flex-col gap-8 rounded-3xl bg-brand-700 p-7 text-white/90 md:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="h2 text-white">Siap berangkat?</h2>
            <p className="mt-3 max-w-md text-lg">Kirim tanggal dan tujuan Anda. Kami bantu pilihkan mobilnya.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a className="btn btn-lg btn-white max-sm:w-full" href={waLink("saya ingin konsultasi rencana perjalanan.")} target="_blank" rel="noreferrer"><WhatsAppIcon className="size-5 text-[#25d366]" /> Chat WhatsApp</a>
            <a className="btn btn-lg btn-glass tabular-nums max-sm:w-full" href={PHONE_HREF}><PhoneIcon /> {PHONE_DISPLAY}</a>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-200">
        <div className="wrap grid grid-cols-2 gap-x-6 gap-y-8 py-10 max-lg:[&>:first-child]:col-span-2 max-lg:[&>:last-child]:col-span-2 lg:gap-10 lg:py-12 lg:grid-cols-[1.7fr_1fr_1fr_1.4fr]">
          <div><Logo /><p className="mt-4">{BRAND_TAGLINE}</p></div>
          <nav aria-label="Sewa mobil"><p className={head}>Sewa mobil</p><Link className={item} href="/armada">Armada dan harga</Link><Link className={item} href="/layanan">Layanan</Link></nav>
          <nav aria-label="Bantuan"><p className={head}>Bantuan</p><Link className={item} href="/faq">Pertanyaan umum</Link><Link className={item} href="/tentang">Tentang kami</Link><Link className={item} href="/privasi">Privasi</Link><Link className={item} href="/login">Masuk staf</Link></nav>
          <div><p className={head}>Kantor, buka 24 jam</p><a className={item} href={MAPS_URL} target="_blank" rel="noreferrer"><span>{ADDRESS_LINES[0]}<br />{ADDRESS_LINES[1]}</span></a></div>
        </div>
        <div className="wrap flex flex-wrap justify-between gap-x-6 gap-y-2 pb-8 text-sm text-slate-500">
          <span>© 2026 {BRAND_NAME}</span>
          {HERO_VIDEO && HERO_VIDEO_CREDIT && <a className="py-2 hover:text-slate-900" href={HERO_VIDEO_CREDIT.href} target="_blank" rel="noreferrer">{HERO_VIDEO_CREDIT.text}</a>}
        </div>
      </div>
    </footer>
  );
}

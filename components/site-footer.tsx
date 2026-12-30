import Link from "next/link";
import { ADDRESS_LINES, BRAND_NAME, BRAND_TAGLINE, HERO_VIDEO, HERO_VIDEO_CREDIT, MAPS_URL, PHONE_DISPLAY, PHONE_HREF } from "@/data/business";
import { waLink } from "@/lib/rental";
import { Logo } from "./logo";

const item = "block py-1.5 text-[15px] text-brand-100 hover:text-white hover:underline underline-offset-4";

export function SiteFooter() {
  return (
    <footer className="bg-brand-900 text-brand-100">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr]">
        <div>
          <Logo inverse />
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed">{BRAND_TAGLINE}</p>
        </div>
        <nav aria-label="Jelajahi">
          <p className="mb-2 font-semibold text-white">Jelajahi</p>
          <Link className={item} href="/armada">Armada</Link>
          <Link className={item} href="/layanan">Layanan</Link>
          <Link className={item} href="/#estimasi">Hitung biaya</Link>
        </nav>
        <nav aria-label="Bantuan">
          <p className="mb-2 font-semibold text-white">Bantuan</p>
          <Link className={item} href="/faq">Pertanyaan umum</Link>
          <Link className={item} href="/tentang">Tentang kami</Link>
          <Link className={item} href="/login">Masuk staf</Link>
        </nav>
        <div>
          <p className="mb-2 font-semibold text-white">Kontak, 24 jam</p>
          <a className={item} href={PHONE_HREF}>{PHONE_DISPLAY}</a>
          <a className={item} href={waLink("saya ingin bertanya.")} target="_blank" rel="noreferrer">WhatsApp</a>
          <a className={item} href={MAPS_URL} target="_blank" rel="noreferrer">{ADDRESS_LINES[0]}<br />{ADDRESS_LINES[1]}</a>
        </div>
      </div>
      <div className="wrap"><div className="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-white/15 py-5 text-sm text-brand-200">
        <span>© 2026 {BRAND_NAME}</span>
        {HERO_VIDEO && HERO_VIDEO_CREDIT && <a className="hover:text-white" href={HERO_VIDEO_CREDIT.href} target="_blank" rel="noreferrer">{HERO_VIDEO_CREDIT.text}</a>}
      </div></div>
    </footer>
  );
}

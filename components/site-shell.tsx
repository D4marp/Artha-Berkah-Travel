import { PHONE_HREF } from "@/data/business";
import { waLink } from "@/lib/rental";
import { PhoneIcon, WhatsAppIcon } from "./icons";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      {/* Bar tindakan di ponsel */}
      <div className="h-[76px] lg:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-50 flex gap-2 border-t border-slate-200 bg-white p-3 lg:hidden" style={{ paddingBottom: "max(.75rem, env(safe-area-inset-bottom))" }}>
        <a href={PHONE_HREF} aria-label="Telepon" className="btn btn-quiet size-13 px-0"><PhoneIcon /></a>
        <a href={waLink("saya ingin tanya sewa mobil.")} target="_blank" rel="noreferrer" className="btn btn-lg btn-primary flex-1"><WhatsAppIcon /> Pesan via WhatsApp</a>
      </div>
    </>
  );
}

export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <section className="wrap pt-10 pb-10 md:pt-16 md:pb-12">
      <h1 className="h1 max-w-3xl">{title}</h1>
      {children && <p className="mt-4 max-w-xl text-lg leading-relaxed">{children}</p>}
    </section>
  );
}

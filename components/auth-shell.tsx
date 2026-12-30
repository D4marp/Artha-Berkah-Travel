import Image from "next/image";
import { HERO_POSTER } from "@/data/business";
import { Logo } from "./logo";

// Kerangka halaman masuk dan pendaftaran: formulir di kiri, foto perjalanan di kanan.
export function AuthShell({ title, text, children }: { title: string; text: React.ReactNode; children: React.ReactNode }) {
  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <section className="flex flex-col px-5 py-6 md:px-10">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="h2">{title}</h1>
          <p className="mt-2 text-slate-600">{text}</p>
          <div className="mt-7">{children}</div>
        </div>
      </section>
      <div className="hidden p-3 lg:block" aria-hidden>
        <div className="relative h-full overflow-hidden rounded-3xl bg-slate-100"><Image src={HERO_POSTER} alt="" fill sizes="50vw" className="object-cover" /></div>
      </div>
    </main>
  );
}

export function PasswordToggle({ show, onToggle, children }: { show: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <span className="relative block">
      {children}
      <button type="button" onClick={onToggle} aria-pressed={show} className="absolute inset-y-0 right-0 px-4 text-sm font-medium text-brand-700" aria-label={show ? "Sembunyikan password" : "Tampilkan password"}>{show ? "Tutup" : "Lihat"}</button>
    </span>
  );
}

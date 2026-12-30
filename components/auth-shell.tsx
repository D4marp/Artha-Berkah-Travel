import Image from "next/image";
import { Logo } from "./logo";

// Kerangka halaman masuk dan pendaftaran: formulir di kiri, foto di kanan.
export function AuthShell({ title, text, children }: { title: string; text: React.ReactNode; children: React.ReactNode }) {
  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <section className="flex flex-col px-5 py-6 md:px-10">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-bold tracking-[-0.03em]">{title}</h1>
          <p className="mt-2 text-slate-600">{text}</p>
          <div className="mt-7">{children}</div>
        </div>
      </section>
      <div className="relative hidden bg-slate-100 lg:block">
        <Image src="/fleet-suv.jpg" alt="" fill preload sizes="50vw" className="object-cover" />
      </div>
    </main>
  );
}

export function PasswordToggle({ show, onToggle, children }: { show: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <span className="relative block">
      {children}
      <button type="button" onClick={onToggle} aria-pressed={show} className="absolute inset-y-0 right-0 px-3 text-sm font-semibold text-brand-700" aria-label={show ? "Sembunyikan password" : "Tampilkan password"}>{show ? "Tutup" : "Lihat"}</button>
    </span>
  );
}

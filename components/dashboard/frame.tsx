"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CloseIcon, LogoutIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { useCallback, useEffect, useRef, useState } from "react";
import { clearSession, getSession, type SessionUser } from "@/lib/api";

export type FrameContext = { user: SessionUser; flash: (text: string) => void; onUnauthorized: () => void };

const tabs = [
  { id: "armada", href: "/dashboard", label: "Armada", admin: false },
  { id: "pengguna", href: "/dashboard/pengguna", label: "Pengguna", admin: true },
] as const;

// Kerangka halaman dashboard: penjagaan login, navigasi, dan notifikasi.
export function DashboardFrame({ active, title, subtitle, children }: { active: "armada" | "pengguna"; title: string; subtitle: string; children: (ctx: FrameContext) => React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [notice, setNotice] = useState("");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const session = getSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    setUser(session.user);
  }, [router]);

  const flash = useCallback((text: string) => {
    setNotice(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(""), 3200);
  }, []);

  const onUnauthorized = useCallback(() => {
    clearSession();
    router.replace("/login");
  }, [router]);

  if (!user) return <main className="min-h-svh bg-slate-50" aria-busy="true" />;

  return (
    <div className="min-h-svh bg-slate-50">
      {notice && <div className="fixed inset-x-4 bottom-4 z-[100] mx-auto flex w-fit max-w-full items-center gap-3 rounded-full bg-slate-900 py-2 pr-2 pl-5 font-medium text-white shadow-lg" role="status">{notice}<button className="grid size-9 place-items-center rounded-full hover:bg-white/10" onClick={() => setNotice("")} aria-label="Tutup"><CloseIcon /></button></div>}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white text-slate-600">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center gap-x-8 px-4 md:px-8">
          <div className="flex h-16 items-center"><Logo /></div>
          <nav className="order-last flex w-full gap-6 md:order-none md:h-16 md:w-auto" aria-label="Dashboard">
            {tabs.filter((t) => !t.admin || user.role === "admin").map((t) => <Link key={t.id} href={t.href} aria-current={active === t.id ? "page" : undefined} className="flex h-11 items-center border-y-2 border-transparent font-medium hover:text-slate-900 aria-[current=page]:border-b-brand-700 aria-[current=page]:text-slate-900 md:h-full">{t.label}</Link>)}
            <Link href="/" className="flex h-11 items-center font-medium hover:text-slate-900 md:h-full">Lihat website</Link>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <span className="hidden text-right text-sm leading-tight sm:block"><strong className="block font-medium text-slate-900">{user.name}</strong>{user.role === "admin" ? "Administrator" : "Staf"}</span>
            <button className="icon-btn" onClick={onUnauthorized} aria-label="Keluar" title="Keluar"><LogoutIcon /></button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1100px] px-4 py-8 md:px-8">
        <h1 className="h2">{title}</h1>
        <p className="mt-1 mb-6 text-slate-600">{subtitle}</p>
        {children({ user, flash, onUnauthorized })}
      </main>
    </div>
  );
}

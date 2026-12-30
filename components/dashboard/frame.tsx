"use client";

import { useRouter } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { clearSession, getSession, type SessionUser } from "@/lib/api";
import { DashboardSidebar, type DashboardSection } from "./sidebar";

export type FrameContext = { user: SessionUser; flash: (text: string) => void; onUnauthorized: () => void };

// Kerangka halaman dashboard: penjagaan login, sidebar, header, dan notifikasi (toast).
export function DashboardFrame({ active, title, subtitle, children }: { active: DashboardSection; title: string; subtitle: string; children: (ctx: FrameContext) => React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [open, setOpen] = useState(false);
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
    <div className="min-h-svh bg-slate-50 lg:pl-60">
      {notice && <div className="fixed top-4 right-4 z-[100] flex max-w-sm items-center gap-3 rounded-lg bg-slate-900 py-2 pr-2 pl-4 text-sm font-medium text-white shadow-lg" role="status">{notice}<button className="grid size-8 place-items-center rounded-md hover:bg-white/10" onClick={() => setNotice("")} aria-label="Tutup"><X className="size-4" /></button></div>}
      <DashboardSidebar active={active} open={open} onClose={() => setOpen(false)} role={user.role} />
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 md:px-8">
        <button className="-ml-2 grid size-10 place-items-center rounded-lg hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Buka menu"><Menu className="size-5" /></button>
        <div className="ml-auto flex items-center gap-3 text-right text-sm leading-tight">
          <div><strong className="block font-semibold text-slate-900">{user.name}</strong><span className="text-slate-500">{user.role === "admin" ? "Administrator" : "Staf operasional"}</span></div>
          <button className="btn btn-outline h-10 px-3" onClick={onUnauthorized}><LogOut className="size-4" aria-hidden /> Keluar</button>
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-8">
        <h1 className="text-2xl font-bold tracking-[-0.02em]">{title}</h1>
        <p className="mt-1 mb-6 text-slate-600">{subtitle}</p>
        {children({ user, flash, onUnauthorized })}
      </main>
    </div>
  );
}

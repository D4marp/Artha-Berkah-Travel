"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardFrame, type FrameContext } from "@/components/dashboard/frame";
import { CheckIcon, CopyIcon, KeyIcon, TrashIcon, UserPlusIcon } from "@/components/icons";
import { UnauthorizedError, authedFetch } from "@/lib/api";

type Account = { username: string; name: string; role: string; root: boolean; created_at: string };
type Invite = { id: string; role: string; created_by: string; expires_at: string };
type Fresh = { id: string; code: string; role: string; expires_at: string };

const roleLabel = (r: string) => (r === "admin" ? "Administrator" : "Staf");
const fmt = (iso: string) => new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

export default function PenggunaPage() {
  return (
    <DashboardFrame active="pengguna" title="Pengguna" subtitle="Undang dan kelola akun yang bisa masuk ke dashboard.">
      {(ctx) => (ctx.user.role === "admin" ? <Manager {...ctx} /> : <p className="panel p-6">Halaman ini khusus administrator.</p>)}
    </DashboardFrame>
  );
}

function Manager({ user, flash, onUnauthorized }: FrameContext) {
  const [users, setUsers] = useState<Account[] | null>(null);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [error, setError] = useState("");
  const [role, setRole] = useState<"staff" | "admin">("staff");
  const [fresh, setFresh] = useState<Fresh | null>(null);
  const [copied, setCopied] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [u, i] = await Promise.all([authedFetch<{ data: Account[] }>("/users"), authedFetch<{ data: Invite[] }>("/invites")]);
      setUsers(u.data);
      setInvites(i.data);
      setError("");
    } catch (err) {
      if (err instanceof UnauthorizedError) return onUnauthorized();
      setError(err instanceof TypeError ? "Server tidak dapat dihubungi." : (err as Error).message);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    load();
  }, [load]);

  const fail = (err: unknown) => {
    if (err instanceof UnauthorizedError) return onUnauthorized();
    flash(err instanceof Error ? err.message : "Terjadi kesalahan");
  };

  const createInvite = async () => {
    setBusy(true);
    try {
      setFresh(await authedFetch<Fresh>("/invites", { method: "POST", body: JSON.stringify({ role }) }));
      setCopied("");
      load();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 2000);
    } catch {
      flash("Salin manual: blok teksnya lalu tekan Ctrl/Cmd+C");
    }
  };

  const revoke = async (inv: Invite) => {
    if (!window.confirm("Cabut undangan ini? Kodenya tidak akan bisa dipakai lagi.")) return;
    try {
      await authedFetch(`/invites/${inv.id}`, { method: "DELETE" });
      if (fresh?.id === inv.id) setFresh(null);
      flash("Undangan dicabut");
      load();
    } catch (err) {
      fail(err);
    }
  };

  const remove = async (acc: Account) => {
    if (!window.confirm(`Hapus akun ${acc.name} (${acc.username})? Orang ini langsung tidak bisa masuk lagi.`)) return;
    try {
      await authedFetch(`/users/${encodeURIComponent(acc.username)}`, { method: "DELETE" });
      flash(`${acc.username} dihapus`);
      load();
    } catch (err) {
      fail(err);
    }
  };

  const link = fresh ? `${window.location.origin}/daftar?kode=${fresh.code}` : "";

  return (
    <>
      <section className="panel mb-5 p-5 md:p-6">
        <div className="mb-4">
          <div><h2 className="text-lg">Undang pengguna baru</h2><p className="mt-1 max-w-2xl text-sm text-slate-600">Buat kode sekali pakai, lalu kirim tautannya lewat jalur pribadi (WhatsApp pribadi, bukan grup). Kode berlaku 24 jam.</p></div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">Peran
            <select value={role} onChange={(e) => setRole(e.target.value as "staff" | "admin")} className="field w-auto">
              <option value="staff">Staf (booking, perbaikan, sparepart)</option>
              <option value="admin">Administrator (akses penuh, termasuk pembukuan)</option>
            </select>
          </label>
          <button className="btn btn-primary" onClick={createInvite} disabled={busy}><UserPlusIcon /> {busy ? "Membuat..." : "Buat kode undangan"}</button>
        </div>

        {fresh && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4" role="status">
            <p className="text-sm font-semibold text-amber-900">Kode hanya tampil sekali ini. Salin sekarang.</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <code className="rounded-xl bg-white px-4 py-3 text-lg font-semibold tracking-widest text-slate-900 ring-1 ring-amber-200" style={{ fontFamily: "ui-monospace, Menlo, monospace" }}>{fresh.code}</code>
              <button className="btn btn-quiet" onClick={() => copy(fresh.code, "code")}>{copied === "code" ? <CheckIcon /> : <CopyIcon />} Salin kode</button>
              <button className="btn btn-primary" onClick={() => copy(link, "link")}>{copied === "link" ? <CheckIcon /> : <CopyIcon />} Salin tautan undangan</button>
            </div>
            <p className="mt-3 break-all text-xs text-slate-600">{link}</p>
            <p className="mt-1 text-xs text-slate-600">Peran: <strong>{roleLabel(fresh.role)}</strong> · kedaluwarsa {fmt(fresh.expires_at)} · sekali pakai</p>
          </div>
        )}
      </section>

      {invites.length > 0 && (
        <section className="panel mb-5">
          <div className="px-5 py-4"><h2 className="text-lg">Undangan aktif</h2><p className="text-sm text-slate-500">Belum dipakai dan belum kedaluwarsa</p></div>
          <ul className="divide-y divide-slate-200 border-t border-slate-200">
            {invites.map((inv) => (
              <li key={inv.id} className="flex items-center gap-3 px-5 py-3">
                <KeyIcon className="size-5 text-slate-500" />
                <p className="flex-1"><strong className="text-slate-900">{roleLabel(inv.role)}</strong><span className="block text-sm text-slate-500">Dibuat {inv.created_by}, berlaku sampai {fmt(inv.expires_at)}</span></p>
                <button className="h-11 rounded-full px-4 font-medium text-red-700 hover:bg-red-50" onClick={() => revoke(inv)}>Cabut</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="panel">
        <div className="px-5 py-4"><h2 className="text-lg">Akun terdaftar</h2><p className="text-sm text-slate-500">{error || `${users?.length ?? 0} akun`}</p></div>
        <ul className="divide-y divide-slate-200 border-t border-slate-200">
          {(users ?? []).map((acc) => (
            <li key={acc.username} className="flex min-h-[68px] items-center gap-3 px-5 py-3">
              <p className="min-w-0 flex-1"><strong className="text-slate-900">{acc.name}</strong>{acc.username === user.username && <span className="status gray ml-2">Anda</span>}<span className="block truncate text-sm text-slate-500">{acc.username}{!acc.root && `, dibuat ${fmt(acc.created_at)}`}</span></p>
              <span className={`status ${acc.role === "admin" ? "gold" : "gray"}`}>{roleLabel(acc.role)}</span>
              {!acc.root && acc.username !== user.username && <button className="icon-btn hover:bg-red-50 hover:text-red-700" aria-label={`Hapus ${acc.username}`} onClick={() => remove(acc)}><TrashIcon /></button>}
            </li>
          ))}
        </ul>
        {!users && !error && <div className="empty-state">Memuat...</div>}
      </section>
      <p className="mt-4 text-sm text-slate-500">Akun utama berasal dari konfigurasi server dan tidak bisa dihapus dari sini. Untuk mengganti peran seseorang, hapus akunnya lalu undang ulang.</p>
    </>
  );
}

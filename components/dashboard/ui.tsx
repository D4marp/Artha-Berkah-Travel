"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronDownIcon, CloseIcon } from "@/components/icons";
import { rupiah, type Car } from "@/data/cars";
import { UnauthorizedError, authedFetch } from "@/lib/api";
import { METHODS, today, type Method } from "@/lib/ops";

// Data dari API. `path` null berarti belum perlu dimuat.
export function useLoad<T>(path: string | null, onUnauthorized: () => void) {
  const [state, setState] = useState<{ path: string | null; data: T | null; error: string }>({ path: null, data: null, error: "" });
  const latest = useRef(path);
  const load = useCallback(async () => {
    latest.current = path;
    if (!path) return;
    try {
      const { data } = await authedFetch<{ data: T }>(path);
      if (latest.current === path) setState({ path, data, error: "" });
    } catch (err) {
      if (err instanceof UnauthorizedError) return onUnauthorized();
      if (latest.current === path) setState((s) => ({ path, data: s.path === path ? s.data : null, error: errorText(err) }));
    }
  }, [path, onUnauthorized]);
  useEffect(() => { load(); }, [load]);
  // Data periode sebelumnya tidak pernah tampil sebagai data periode yang baru dipilih.
  return state.path === path ? { data: state.data, error: state.error, reload: load } : { data: null, error: "", reload: load };
}

export const errorText = (err: unknown) => (err instanceof TypeError ? "Server tidak dapat dihubungi." : err instanceof Error ? err.message : "Terjadi kesalahan");
export const send = <T = unknown,>(method: "POST" | "PUT" | "DELETE", path: string, body?: unknown) => authedFetch<T>(path, { method, body: body === undefined ? undefined : JSON.stringify(body) });

export const rp = (n: number) => `${n < 0 ? "-" : ""}Rp${rupiah(Math.abs(n))}`;
export const num = (n: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);
export const sum = <T,>(rows: T[], pick: (row: T) => number) => rows.reduce((n, r) => n + pick(r), 0);
const utc = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00Z`);
export const day = (iso: string) => utc(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const clock = (iso: string) => iso.slice(11, 16).replace(":", ".");
export const monthName = (m: string) => utc(`${m}-01`).toLocaleDateString("id-ID", { month: "long", year: "numeric", timeZone: "UTC" });
export const daysBetween = (a: string, b: string) => Math.round((utc(b).getTime() - utc(a).getTime()) / 86_400_000);

export function Modal({ title, onClose, children, wide = true }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, []);
  return (
    <dialog ref={ref} className={`sheet ${wide ? "" : "max-w-lg"}`} aria-labelledby={heading} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className="mb-5 flex items-start justify-between gap-3">
        <h2 id={heading} className="h3 pt-2">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Tutup" className="icon-btn"><CloseIcon /></button>
      </div>
      {children}
    </dialog>
  );
}

// Formulir di dalam jendela: menangani proses simpan, pesan kesalahan, dan sesi yang habis.
export function SheetForm({ submit, label, onClose, onUnauthorized, children, danger = false }: { submit: () => Promise<void>; label: string; onClose: () => void; onUnauthorized: () => void; children: React.ReactNode; danger?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <form onSubmit={async (e) => {
      e.preventDefault();
      if (busy) return;
      setBusy(true);
      setError("");
      try {
        await submit();
      } catch (err) {
        if (err instanceof UnauthorizedError) return onUnauthorized();
        setError(errorText(err));
        setBusy(false);
      }
    }}>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
      {error && <p className="form-error mt-4" role="alert">{error}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn btn-quiet" onClick={onClose}>Batal</button>
        <button className={`btn ${danger ? "bg-red-700 text-white hover:bg-red-800" : "btn-primary"}`} disabled={busy}>{busy ? "Menyimpan..." : label}</button>
      </div>
    </form>
  );
}

export function Field({ label, full = false, hint, children }: { label: string; full?: boolean; hint?: string; children: React.ReactNode }) {
  return <label className={`block min-w-0 ${full ? "sm:col-span-2" : ""}`}><span className="label">{label}</span>{children}{hint && <span className="mt-1.5 block text-sm text-slate-500">{hint}</span>}</label>;
}

// Angka rupiah dengan titik ribuan. Nilainya berupa digit saja, kosong berarti belum diisi.
export function Money({ value, onChange, ...rest }: { value: string; onChange: (digits: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <span className="relative block">
      <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-500" aria-hidden>Rp</span>
      <input {...rest} className="field pl-10 tabular-nums" inputMode="numeric" autoComplete="off" value={value && rupiah(Number(value))} onChange={(e) => onChange(e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 11))} />
    </span>
  );
}

export function MethodSelect({ value, onChange }: { value: Method; onChange: (m: Method) => void }) {
  return <select className="field" value={value} onChange={(e) => onChange(e.target.value as Method)}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select>;
}

export function PastDate({ value, onChange }: { value: string; onChange: (d: string) => void }) {
  return <input type="date" className="field" required max={today()} value={value} onChange={(e) => onChange(e.target.value)} />;
}

export type CarPick = { car_slug: string | null; car_name: string; plate: string };
export function CarFields({ cars, value, onChange, plates }: { cars: Car[]; value: CarPick; onChange: (v: CarPick) => void; plates: string[] }) {
  const list = useId();
  return (
    <>
      <Field label="Mobil">
        <select className="field" required value={value.car_slug ?? (value.car_name ? "-" : "")} onChange={(e) => { const c = cars.find((x) => x.slug === e.target.value); if (c) onChange({ ...value, car_slug: c.slug, car_name: c.name }); }}>
          <option value="" disabled>Pilih mobil</option>
          {!value.car_slug && value.car_name && <option value="-">{value.car_name} (sudah dihapus dari armada)</option>}
          {cars.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Plat nomor">
        <input className="field uppercase placeholder:normal-case" value={value.plate} maxLength={12} autoComplete="off" list={list} placeholder="mis. H 1234 AB" onChange={(e) => onChange({ ...value, plate: e.target.value })} />
        <datalist id={list}>{plates.map((p) => <option key={p} value={p} />)}</datalist>
      </Field>
    </>
  );
}
export const plateList = (rows: { plate: string }[]) => [...new Set(rows.map((r) => r.plate).filter(Boolean))].sort();

export function Segment<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: [T, string][]; label: string }) {
  return (
    <div className="segment max-sm:w-full" role="radiogroup" aria-label={label}>
      {options.map(([id, text]) => <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)}>{text}</button>)}
    </div>
  );
}

// Pemilih bulan ("2027-01") atau tahun ("2027"). Dibuat sendiri karena input bulan bawaan belum ada di semua browser.
export function Period({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const year = value.length === 4;
  const step = (n: number) => {
    if (year) return onChange(String(Number(value) + n));
    const [y, m] = value.split("-").map(Number);
    onChange(new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7));
  };
  return (
    <div className="flex items-center rounded-full border border-slate-300 bg-white max-sm:w-full">
      <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label={year ? "Tahun sebelumnya" : "Bulan sebelumnya"}><ChevronDownIcon className="size-5 rotate-90" /></button>
      <span className="min-w-32 flex-1 text-center font-medium text-slate-900" aria-live="polite">{year ? value : monthName(value)}</span>
      <button type="button" className="icon-btn" onClick={() => step(1)} aria-label={year ? "Tahun berikutnya" : "Bulan berikutnya"}><ChevronDownIcon className="size-5 -rotate-90" /></button>
    </div>
  );
}

export function Figures({ items }: { items: { label: string; value: string; tone?: string }[] }) {
  return (
    <dl className="panel mb-5 grid sm:grid-flow-col sm:auto-cols-fr max-sm:divide-y sm:divide-x divide-slate-200">
      {items.map((i) => <div key={i.label} className="flex items-baseline justify-between gap-3 px-5 py-3.5 sm:block sm:py-4"><dt className="text-sm text-slate-500">{i.label}</dt><dd className={`text-xl font-semibold tracking-tight tabular-nums sm:mt-1 sm:text-2xl ${i.tone ?? "text-slate-900"}`}>{i.value}</dd></div>)}
    </dl>
  );
}

export function ListState({ loading, error, empty, text }: { loading: boolean; error: string; empty: boolean; text: string }) {
  if (error) return <p className="form-error m-4" role="alert">{error}</p>;
  if (loading) return <p className="empty-state">Memuat...</p>;
  return empty ? <p className="empty-state">{text}</p> : null;
}

// Berkas CSV yang langsung terbuka rapi di Excel berbahasa Indonesia (pemisah titik koma).
export function downloadCsv(name: string, rows: (string | number)[][]) {
  const cell = (v: string | number) => {
    if (typeof v === "number") return String(v).replace(".", ",");
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v; // teks tidak boleh dijalankan Excel sebagai rumus
    return `"${safe.replaceAll('"', '""')}"`;
  };
  const url = URL.createObjectURL(new Blob([`\ufeff${rows.map((r) => r.map(cell).join(";")).join("\r\n")}`], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

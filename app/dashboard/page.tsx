"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DashboardFrame, type FrameContext } from "@/components/dashboard/frame";
import { CloseIcon, PencilIcon, PlusIcon, SearchIcon, TrashIcon, UploadIcon } from "@/components/icons";
import type { Car } from "@/data/cars";
import { rupiah } from "@/data/cars";
import { API, UnauthorizedError, authedFetch, getSession } from "@/lib/api";
import { fromApi, toApi, type ApiCar } from "@/lib/cars";
import { carImage } from "@/lib/images";

type Form = {
  slug: string;
  name: string;
  category: string;
  price: string;
  seats: string;
  transmission: string;
  fuel: string;
  image: string;
  rentalType: "Lepas Kunci" | "Dengan Sopir";
  badge: string;
  features: string;
  available: boolean;
};

const emptyForm: Form = { slug: "", name: "", category: "", price: "", seats: "", transmission: "Automatic", fuel: "Bensin", image: "", rentalType: "Lepas Kunci", badge: "", features: "", available: true };

const toForm = (c: Car): Form => ({ slug: c.slug, name: c.name, category: c.category, price: String(c.price), seats: String(c.seats), transmission: c.transmission, fuel: c.fuel, image: c.image, rentalType: c.rentalType, badge: c.badge ?? "", features: c.features.join("\n"), available: c.available });

const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const input = "field";

export default function ArmadaAdmin() {
  return (
    <DashboardFrame active="armada" title="Armada" subtitle="Kelola mobil, harga, foto, dan ketersediaan.">
      {(ctx) => <Manager {...ctx} />}
    </DashboardFrame>
  );
}

function Manager({ user, flash, onUnauthorized }: FrameContext) {
  const isAdmin = user.role === "admin";
  const [cars, setCars] = useState<Car[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<{ mode: "create" | "edit"; form: Form } | null>(null);

  const load = useCallback(async () => {
    try {
      const body = await authedFetch<{ data: ApiCar[] }>("/cars");
      setCars(body.data.map(fromApi));
      setError("");
    } catch (err) {
      if (err instanceof UnauthorizedError) return onUnauthorized();
      setError(err instanceof TypeError ? "Server tidak dapat dihubungi." : (err as Error).message);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => (cars ?? []).filter((c) => `${c.name} ${c.category} ${c.slug}`.toLowerCase().includes(query.toLowerCase())), [cars, query]);

  const handleError = (err: unknown) => {
    if (err instanceof UnauthorizedError) return onUnauthorized();
    flash(err instanceof Error ? err.message : "Terjadi kesalahan");
  };

  const toggle = async (car: Car) => {
    try {
      await authedFetch(`/cars/${car.slug}/availability`, { method: "PATCH", body: JSON.stringify({ available: !car.available }) });
      flash(`${car.name} ${car.available ? "dinonaktifkan" : "diaktifkan"}`);
      load();
    } catch (err) {
      handleError(err);
    }
  };

  const remove = async (car: Car) => {
    if (!window.confirm(`Hapus ${car.name}? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await authedFetch(`/cars/${car.slug}`, { method: "DELETE" });
      flash(`${car.name} dihapus`);
      load();
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className={error ? "form-error" : "text-sm text-slate-600"}>{error || `${cars?.length ?? 0} mobil, ${cars?.filter((c) => c.available).length ?? 0} tersedia`}</p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-11 flex-1 items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-slate-500 focus-within:border-brand-600"><SearchIcon /><input className="w-full min-w-28 bg-transparent text-base text-slate-900 outline-none" placeholder="Cari mobil..." value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Cari mobil" /></label>
          {isAdmin && <button className="btn btn-primary" onClick={() => setEditing({ mode: "create", form: emptyForm })}><PlusIcon /> Tambah mobil</button>}
        </div>
      </div>

      <ul className="panel divide-y divide-slate-200">
        {visible.map((car) => {
          const img = carImage(car.image);
          return (
            <li key={car.slug} className="grid grid-cols-[5rem_1fr_auto] items-center gap-x-4 gap-y-3 p-3 md:grid-cols-[6rem_1fr_9rem_9rem_auto] md:px-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt="" className="aspect-[4/3] w-full rounded-xl bg-slate-100 object-cover" />
              <div className="min-w-0">
                <strong className="block text-[17px] leading-tight text-slate-900">{car.name}</strong>
                <span className="text-sm text-slate-500">{car.category}, {car.seats} kursi, {car.rentalType}</span>
                <span className="block font-semibold text-slate-900 tabular-nums md:hidden">Rp{rupiah(car.price)}</span>
              </div>
              <span className="hidden text-right font-semibold text-slate-900 tabular-nums md:block">Rp{rupiah(car.price)}</span>
              <button type="button" role="switch" aria-checked={car.available} onClick={() => toggle(car)} aria-label={`${car.name} tersedia`} className="col-start-2 flex items-center gap-2.5 justify-self-start text-[15px] font-semibold text-slate-700 max-md:row-start-2 md:col-start-auto md:justify-self-end">
                <span className={`relative h-6 w-11 rounded-full transition-colors ${car.available ? "bg-brand-600" : "bg-slate-300"}`}><span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white transition-transform ${car.available ? "translate-x-5" : ""}`} /></span>
                <span className="w-16 text-left">{car.available ? "Tersedia" : "Nonaktif"}</span>
              </button>
              {isAdmin ? (
                <div className="flex max-md:col-start-3 max-md:row-span-2 max-md:row-start-1 max-md:flex-col">
                  <button className="icon-btn" aria-label={`Ubah ${car.name}`} title="Ubah" onClick={() => setEditing({ mode: "edit", form: toForm(car) })}><PencilIcon /></button>
                  <button className="icon-btn hover:bg-red-50 hover:text-red-700" aria-label={`Hapus ${car.name}`} title="Hapus" onClick={() => remove(car)}><TrashIcon /></button>
                </div>
              ) : <span />}
            </li>
          );
        })}
        {cars && visible.length === 0 && <li className="empty-state">{cars.length ? "Mobil tidak ditemukan." : "Belum ada mobil. Tambahkan mobil pertama."}</li>}
        {!cars && !error && <li className="empty-state">Memuat...</li>}
      </ul>
      {!isAdmin && <p className="mt-4 text-sm text-slate-500">Staf dapat mengaktifkan/menonaktifkan unit. Tambah, ubah, dan hapus hanya untuk administrator.</p>}

      {editing && (
        <CarModal
          mode={editing.mode}
          initial={editing.form}
          onClose={() => setEditing(null)}
          onSaved={(msg) => {
            setEditing(null);
            flash(msg);
            load();
          }}
          onUnauthorized={onUnauthorized}
        />
      )}
    </>
  );
}

function CarModal({ mode, initial, onClose, onSaved, onUnauthorized }: { mode: "create" | "edit"; initial: Form; onClose: () => void; onSaved: (msg: string) => void; onUnauthorized: () => void }) {
  const [f, setF] = useState<Form>(initial);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function uploadPhoto(file: File) {
    setUploading(true);
    setError("");
    try {
      const data = new FormData();
      data.append("file", file);
      const session = getSession();
      const res = await fetch(`${API}/uploads`, { method: "POST", headers: session ? { Authorization: `Bearer ${session.token}` } : {}, body: data });
      if (res.status === 401) return onUnauthorized();
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Gagal mengunggah foto");
      set("image", body.path);
    } catch (err) {
      setError(err instanceof TypeError ? "Server tidak dapat dihubungi." : err instanceof Error ? err.message : "Gagal mengunggah foto");
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const car: Car = {
      slug: f.slug,
      name: f.name,
      category: f.category,
      price: Number(f.price),
      seats: Number(f.seats),
      transmission: f.transmission,
      fuel: f.fuel,
      image: f.image,
      available: f.available,
      rentalType: f.rentalType,
      badge: f.badge || undefined,
      features: f.features.split("\n").map((x) => x.trim()).filter(Boolean),
    };
    try {
      if (mode === "create") {
        await authedFetch("/cars", { method: "POST", body: JSON.stringify(toApi(car)) });
        onSaved(`${car.name} ditambahkan`);
      } else {
        await authedFetch(`/cars/${f.slug}`, { method: "PUT", body: JSON.stringify(toApi(car)) });
        onSaved(`${car.name} diperbarui`);
      }
    } catch (err) {
      if (err instanceof UnauthorizedError) return onUnauthorized();
      setError(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setBusy(false);
    }
  }

  const preview = f.image ? carImage(f.image) : null;

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 md:p-8" role="dialog" aria-modal="true" aria-label={mode === "create" ? "Tambah mobil" : "Ubah mobil"}>
      <form onSubmit={submit} className="w-full max-w-2xl rounded-3xl bg-white p-5 shadow-xl md:p-7">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="h3 text-slate-900">{mode === "create" ? "Tambah mobil" : `Ubah ${f.name || "mobil"}`}</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="icon-btn"><CloseIcon /></button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2"><span className="label">Nama mobil</span>
            <input className={input} value={f.name} required maxLength={80} onChange={(e) => { set("name", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} placeholder="mis. Toyota Avanza Veloz" /></label>
          <label className="block"><span className="label">Slug (alamat URL){mode === "edit" && ", tidak bisa diubah"}</span>
            <input className={`${input} disabled:bg-slate-100`} value={f.slug} required disabled={mode === "edit"} maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="huruf kecil, angka, dan tanda hubung" onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} /></label>
          <label className="block"><span className="label">Kategori</span>
            <input className={input} value={f.category} required maxLength={40} list="kategori" onChange={(e) => set("category", e.target.value)} placeholder="City Car, Family MPV, Minibus..." />
            <datalist id="kategori">{["City Car", "Family MPV", "Business MPV", "Premium SUV", "Minibus", "Mobil Listrik", "Executive"].map((c) => <option key={c} value={c} />)}</datalist></label>
          <label className="block"><span className="label">Harga per hari (Rp)</span>
            <input className={input} type="number" min={10000} step={1000} required value={f.price} onChange={(e) => set("price", e.target.value)} /></label>
          <label className="block"><span className="label">Jumlah kursi</span>
            <input className={input} type="number" min={1} max={60} required value={f.seats} onChange={(e) => set("seats", e.target.value)} /></label>
          <label className="block"><span className="label">Transmisi</span>
            <input className={input} value={f.transmission} required maxLength={30} onChange={(e) => set("transmission", e.target.value)} placeholder="Automatic / Manual" /></label>
          <label className="block"><span className="label">Bahan bakar</span>
            <input className={input} value={f.fuel} required maxLength={30} onChange={(e) => set("fuel", e.target.value)} placeholder="Bensin / Diesel / Listrik" /></label>
          <label className="block"><span className="label">Jenis layanan</span>
            <select className={input} value={f.rentalType} onChange={(e) => set("rentalType", e.target.value as Form["rentalType"])}><option>Lepas Kunci</option><option>Dengan Sopir</option></select></label>
          <label className="block"><span className="label">Lencana (opsional)</span>
            <input className={input} value={f.badge} maxLength={30} onChange={(e) => set("badge", e.target.value)} placeholder="mis. Paling diminati" /></label>

          <div className="sm:col-span-2">
            <span className="label">Foto mobil</span>
            <div className="flex items-start gap-3">
              <div className="h-24 w-36 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {preview && <img src={preview.src} alt="Pratinjau foto" className="size-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) uploadPhoto(file); e.target.value = ""; }} />
                <button type="button" className="btn btn-quiet" disabled={uploading} onClick={() => fileRef.current?.click()}><UploadIcon /> {uploading ? "Mengunggah..." : "Unggah foto"}</button>
                <input className={input} value={f.image} required onChange={(e) => set("image", e.target.value)} placeholder="atau isi path/URL: /fleet-mpv.jpg atau https://..." />
                <p className="text-xs text-slate-500">JPG, PNG, atau WebP, maks 4 MB. Disarankan rasio 4:3, sudut samping, latar bersih.</p>
              </div>
            </div>
          </div>

          <label className="block sm:col-span-2"><span className="label">Fasilitas (satu per baris, maks 12)</span>
            <textarea className={`${input} h-28 py-2`} value={f.features} onChange={(e) => set("features", e.target.value)} placeholder={"AC dingin\nAudio Bluetooth\nBagasi luas"} /></label>

          <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 sm:col-span-2"><input type="checkbox" className="size-4 accent-brand-700" checked={f.available} onChange={(e) => set("available", e.target.checked)} /> Tersedia untuk dipesan</label>
        </div>

        {error && <div className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm font-semibold text-red-700" role="alert">{error}</div>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn btn-quiet" onClick={onClose}>Batal</button>
          <button className="btn btn-primary" disabled={busy || uploading}>{busy ? "Menyimpan..." : mode === "create" ? "Tambah mobil" : "Simpan perubahan"}</button>
        </div>
      </form>
    </div>
  );
}

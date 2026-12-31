"use client";

import { useMemo, useState } from "react";
import { DashboardFrame, type FrameContext } from "@/components/dashboard/frame";
import { CarFields, Field, ListState, MethodSelect, Modal, Money, PastDate, Period, Segment, SheetForm, day, daysBetween, downloadCsv, errorText, num, plateList, rp, send, sum, useLoad } from "@/components/dashboard/ui";
import { CheckIcon, CloseIcon, PencilIcon, PlusIcon, TrashIcon } from "@/components/icons";
import type { Car } from "@/data/cars";
import { UnauthorizedError } from "@/lib/api";
import { fromApi, type ApiCar } from "@/lib/cars";
import { MAINTENANCE_STATUS, today, type Booking, type Maintenance, type Method, type Part } from "@/lib/ops";

type Status = Maintenance["status"];
type Editing = { item: Maintenance | null; finish?: boolean };
const JOBS = ["Ganti oli mesin", "Servis berkala", "Ganti kampas rem", "Ganti ban", "Spooring dan balancing", "Ganti aki", "Tune up", "Servis AC", "Ganti filter udara", "Uji KIR", "Perbaikan bodi"];

export default function PerbaikanPage() {
  return <DashboardFrame active="perbaikan" title="Perbaikan" subtitle="Jadwal servis dan penggantian sparepart setiap unit.">{(ctx) => <Manager {...ctx} />}</DashboardFrame>;
}

function Manager({ user, flash, onUnauthorized }: FrameContext) {
  const [view, setView] = useState<"jadwal" | "riwayat">("jadwal");
  const [year, setYear] = useState(today().slice(0, 4));
  const jobs = useLoad<Maintenance[]>(view === "jadwal" ? "/maintenance" : `/maintenance?year=${year}`, onUnauthorized);
  const catalog = useLoad<ApiCar[]>("/cars", onUnauthorized);
  const parts = useLoad<Part[]>("/parts", onUnauthorized);
  const bookings = useLoad<Booking[]>("/bookings", onUnauthorized);
  const [editing, setEditing] = useState<Editing | null>(null);
  const cars = useMemo(() => (catalog.data ?? []).map(fromApi), [catalog.data]);
  const rows = (jobs.data ?? []).filter((m) => view === "jadwal" || m.status === "selesai" || m.status === "batal");
  const saved = (msg: string) => { setEditing(null); flash(msg); jobs.reload(); parts.reload(); };

  const download = () => downloadCsv(`perbaikan-${year}.csv`, [
    ["Jadwal", "Selesai", "Pekerjaan", "Mobil", "Plat nomor", "Bengkel", "Kilometer", "Status", "Sparepart", "Biaya servis", "Catatan"],
    ...rows.map((m) => [m.date, m.done_on ?? "", m.title, m.car_name, m.plate, m.workshop, m.odometer ?? "", MAINTENANCE_STATUS[m.status], m.parts.map((p) => `${p.name} ${num(p.qty)} ${p.unit}`).join(", "), m.cost, m.notes]),
  ]);
  const remove = async (m: Maintenance) => {
    if (!window.confirm(`Hapus ${m.title} ${m.car_name}?${m.status === "selesai" ? " Biayanya ikut hilang dari Pembukuan dan stok sparepart dikembalikan." : ""}`)) return;
    try {
      await send("DELETE", `/maintenance/${m.id}`);
      saved("Perbaikan dihapus");
    } catch (err) {
      if (err instanceof UnauthorizedError) return onUnauthorized();
      flash(errorText(err));
    }
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Segment label="Tampilan" value={view} onChange={setView} options={[["jadwal", "Terjadwal"], ["riwayat", "Riwayat"]]} />
        {view === "riwayat" && <Period value={year} onChange={setYear} />}
        <button className="btn btn-primary max-sm:w-full sm:ml-auto" onClick={() => setEditing({ item: null })}><PlusIcon /> Tambah jadwal</button>
      </div>
      <div className="panel">
        {view === "riwayat" && rows.length > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4"><h2 className="text-lg">Biaya servis {year}: {rp(sum(rows, (m) => m.cost))}</h2><button className="btn btn-quiet" onClick={download}>Unduh untuk Excel</button></div>}
        <ul className="rows">{rows.map((m) => <Row key={m.id} m={m} bookings={bookings.data ?? []} onFinish={() => setEditing({ item: m, finish: true })} onEdit={() => setEditing({ item: m })} onRemove={user.role === "admin" ? () => remove(m) : undefined} />)}</ul>
        <ListState loading={!jobs.data} error={jobs.error} empty={!rows.length} text={view === "jadwal" ? "Belum ada jadwal perbaikan." : "Belum ada riwayat di tahun ini."} />
      </div>
      {editing && <MaintenanceForm {...editing} cars={cars} stock={parts.data ?? []} plates={plateList([...(jobs.data ?? []), ...(bookings.data ?? [])])} onClose={() => setEditing(null)} onSaved={saved} onUnauthorized={onUnauthorized} />}
    </>
  );
}

function Row({ m, bookings, onFinish, onEdit, onRemove }: { m: Maintenance; bookings: Booking[]; onFinish: () => void; onEdit: () => void; onRemove?: () => void }) {
  const open = m.status === "dijadwalkan" || m.status === "dikerjakan";
  const inDays = daysBetween(today(), m.date);
  const booked = open && m.plate ? bookings.find((b) => b.status !== "selesai" && b.plate === m.plate && b.start_at.slice(0, 10) <= m.date && b.end_at.slice(0, 10) >= m.date) : undefined;
  return (
    <li className="grid gap-x-5 gap-y-3 px-4 py-4 md:grid-cols-[1fr_auto_auto] md:items-center md:px-5">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2"><strong className="text-[17px] text-slate-900">{m.title}</strong>
          {m.status !== "dijadwalkan" && <span className={`status ${m.status === "dikerjakan" ? "amber" : m.status === "selesai" ? "green" : "gray"}`}>{MAINTENANCE_STATUS[m.status]}</span>}
          {m.status === "dijadwalkan" && inDays <= 7 && <span className={`status ${inDays < 0 ? "red" : "amber"}`}>{inDays < 0 ? `Terlewat ${-inDays} hari` : inDays === 0 ? "Hari ini" : `${inDays} hari lagi`}</span>}
          {booked && <span className="status red">Bentrok booking {booked.customer}</span>}</p>
        <p className="mt-1 text-slate-900">{m.car_name}{m.plate && `, ${m.plate}`}</p>
        <p className="text-sm">{m.done_on ? `Selesai ${day(m.done_on)}` : day(m.date)}{m.workshop && `, ${m.workshop}`}{m.odometer != null && `, ${num(m.odometer)} km`}</p>
        {m.parts.length > 0 && <p className="text-sm">Sparepart: {m.parts.map((p) => `${p.name} ${num(p.qty)} ${p.unit}`).join(", ")}</p>}
        {m.notes && <p className="mt-1 text-sm break-words text-slate-500">{m.notes}</p>}
      </div>
      {m.status === "selesai" ? <p className="tabular-nums md:text-right"><strong className="text-slate-900">{rp(m.cost)}</strong><span className="block text-sm">Biaya servis</span></p> : <span className="hidden md:block" />}
      <div className="flex items-center max-md:-mx-1">
        {open && <button className="btn btn-quiet mr-1" onClick={onFinish}><CheckIcon /> Selesai</button>}
        <button className="icon-btn" onClick={onEdit} aria-label={`Ubah ${m.title} ${m.car_name}`} title="Ubah"><PencilIcon /></button>
        {onRemove && <button className="icon-btn hover:bg-red-50 hover:text-red-700" onClick={onRemove} aria-label={`Hapus ${m.title} ${m.car_name}`} title="Hapus"><TrashIcon /></button>}
      </div>
    </li>
  );
}

function MaintenanceForm({ item, finish, cars, stock, plates, onClose, onSaved, onUnauthorized }: Editing & { cars: Car[]; stock: Part[]; plates: string[]; onClose: () => void; onSaved: (msg: string) => void; onUnauthorized: () => void }) {
  const [f, setF] = useState({
    car_slug: item?.car_slug ?? null, car_name: item?.car_name ?? "", plate: item?.plate ?? "", title: item?.title ?? "", date: item?.date ?? today(), workshop: item?.workshop ?? "", odometer: item?.odometer != null ? String(item.odometer) : "",
    status: (finish ? "selesai" : item?.status ?? "dijadwalkan") as Status, done_on: item?.done_on ?? today(), cost: item?.cost ? String(item.cost) : "", method: item?.method ?? ("Tunai" as Method), next_date: "", notes: item?.notes ?? "",
  });
  const [used, setUsed] = useState((item?.parts ?? []).map((p) => ({ part_id: String(p.part_id), qty: String(p.qty) })));
  const set = (patch: Partial<typeof f>) => setF({ ...f, ...patch });
  const done = f.status === "selesai";
  const before = (id: number) => item?.parts.find((p) => p.part_id === id)?.qty ?? 0;

  const submit = async () => {
    const body = { ...f, cost: Number(f.cost || 0), odometer: f.odometer ? Number(f.odometer) : null, next_date: f.next_date || null, parts: used.map((u) => ({ part_id: Number(u.part_id), qty: Number(u.qty) })) };
    await (item ? send("PUT", `/maintenance/${item.id}`, body) : send("POST", "/maintenance", body));
    onSaved(done && item?.status !== "selesai" ? "Perbaikan selesai dicatat" : item ? "Perbaikan diperbarui" : "Jadwal ditambahkan");
  };

  return (
    <Modal title={finish ? `Selesaikan ${item!.title}` : item ? `Ubah ${item.title}` : "Tambah jadwal perbaikan"} onClose={onClose}>
      <SheetForm submit={submit} label="Simpan" onClose={onClose} onUnauthorized={onUnauthorized}>
        <CarFields cars={cars} plates={plates} value={f} onChange={set} />
        <Field label="Jenis pekerjaan" full><input className="field" required maxLength={120} list="pekerjaan" autoComplete="off" placeholder="mis. Ganti oli mesin" value={f.title} onChange={(e) => set({ title: e.target.value })} /><datalist id="pekerjaan">{JOBS.map((j) => <option key={j} value={j} />)}</datalist></Field>
        <Field label="Tanggal jadwal"><input type="date" className="field" required value={f.date} onChange={(e) => set({ date: e.target.value })} /></Field>
        <Field label="Status"><select className="field" value={f.status} onChange={(e) => set({ status: e.target.value as Status })}>{Object.entries(MAINTENANCE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label="Bengkel (opsional)"><input className="field" maxLength={80} value={f.workshop} onChange={(e) => set({ workshop: e.target.value })} /></Field>
        <Field label="Kilometer (opsional)"><input className="field" type="number" inputMode="numeric" min={0} max={5000000} value={f.odometer} onChange={(e) => set({ odometer: e.target.value })} /></Field>
        {done && (
          <>
            <Field label="Tanggal selesai"><PastDate value={f.done_on} onChange={(done_on) => set({ done_on })} /></Field>
            {item?.status !== "selesai" ? <Field label="Jadwal berikutnya (opsional)"><input type="date" className="field" min={f.done_on} value={f.next_date} onChange={(e) => set({ next_date: e.target.value })} /></Field> : <span className="hidden sm:block" />}
            <Field label="Biaya servis" hint="Di luar sparepart yang diambil dari stok."><Money value={f.cost} onChange={(cost) => set({ cost })} /></Field>
            <Field label="Cara bayar"><MethodSelect value={f.method} onChange={(method) => set({ method })} /></Field>
            <fieldset className="min-w-0 sm:col-span-2">
              <legend className="label">Sparepart yang dipakai dari stok</legend>
              {used.map((u, i) => {
                const change = (patch: Partial<typeof u>) => setUsed(used.map((x, n) => (n === i ? { ...x, ...patch } : x)));
                const part = stock.find((p) => p.id === Number(u.part_id));
                return (
                  <div key={i} className="mb-3 grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_6rem_auto]">
                    <select className="field max-sm:col-span-2" required aria-label="Sparepart" value={u.part_id} onChange={(e) => change({ part_id: e.target.value })}><option value="" disabled>Pilih sparepart</option>{stock.filter((p) => p.id === Number(u.part_id) || !used.some((x) => Number(x.part_id) === p.id)).map((p) => <option key={p.id} value={p.id} disabled={p.stock + before(p.id) <= 0}>{p.name} (sisa {num(p.stock + before(p.id))} {p.unit})</option>)}</select>
                    <input className="field" type="number" inputMode="decimal" required min={0.01} step={0.01} max={part ? part.stock + before(part.id) : undefined} aria-label="Jumlah" placeholder="Jumlah" value={u.qty} onChange={(e) => change({ qty: e.target.value })} />
                    <button type="button" className="icon-btn" aria-label="Hapus baris sparepart" onClick={() => setUsed(used.filter((_, n) => n !== i))}><CloseIcon /></button>
                  </div>
                );
              })}
              {stock.length > used.length ? <button type="button" className="btn btn-quiet" onClick={() => setUsed([...used, { part_id: "", qty: "1" }])}><PlusIcon /> Tambah sparepart</button> : !stock.length && <p className="text-sm text-slate-500">Belum ada sparepart. Daftarkan dulu di halaman Sparepart.</p>}
            </fieldset>
          </>
        )}
        <Field label="Catatan (opsional)" full><textarea className="field h-20" maxLength={500} value={f.notes} onChange={(e) => set({ notes: e.target.value })} /></Field>
      </SheetForm>
    </Modal>
  );
}

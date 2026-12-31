"use client";

import { useState } from "react";
import { DashboardFrame, type FrameContext } from "@/components/dashboard/frame";
import { Field, Figures, ListState, MethodSelect, Modal, Money, PastDate, Period, Segment, SheetForm, day, downloadCsv, errorText, num, rp, send, sum, useLoad } from "@/components/dashboard/ui";
import { MinusIcon, PencilIcon, PlusIcon, SearchIcon, TrashIcon } from "@/components/icons";
import { UnauthorizedError } from "@/lib/api";
import { today, type Method, type Part, type PartMove } from "@/lib/ops";

type View = "stok" | "opname" | "riwayat";
type Sheet = { kind: "form"; part: Part | null } | { kind: "masuk" | "keluar"; part: Part };
const low = (p: Part) => p.stock <= p.min_stock && (p.min_stock > 0 || p.stock === 0);
const signed = (n: number) => `${n > 0 ? "+" : ""}${num(n)}`;

export default function SparepartPage() {
  return <DashboardFrame active="sparepart" title="Sparepart" subtitle="Stok, pembelian, pemakaian, dan stok opname.">{(ctx) => <Manager {...ctx} />}</DashboardFrame>;
}

function Manager(ctx: FrameContext) {
  const { user, flash, onUnauthorized } = ctx;
  const [view, setView] = useState<View>("stok");
  const [query, setQuery] = useState("");
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const parts = useLoad<Part[]>("/parts", onUnauthorized);
  const all = parts.data ?? [];
  const rows = all.filter((p) => `${p.name} ${p.code} ${p.location}`.toLowerCase().includes(query.trim().toLowerCase()));
  const saved = (msg: string) => { setSheet(null); flash(msg); parts.reload(); };

  const remove = async (p: Part) => {
    if (!window.confirm(`Hapus ${p.name}?`)) return;
    try {
      await send("DELETE", `/parts/${p.id}`);
      saved(`${p.name} dihapus`);
    } catch (err) {
      if (err instanceof UnauthorizedError) return onUnauthorized();
      flash(errorText(err));
    }
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Segment label="Tampilan" value={view} onChange={setView} options={[["stok", "Stok"], ["opname", "Opname"], ["riwayat", "Riwayat"]]} />
        <button className="btn btn-primary max-sm:w-full sm:ml-auto" onClick={() => setSheet({ kind: "form", part: null })}><PlusIcon /> Tambah sparepart</button>
      </div>

      {view === "stok" && (
        <>
          {parts.data && <Figures items={[{ label: "Jenis sparepart", value: String(all.length) }, { label: "Perlu dibeli", value: String(all.filter(low).length), tone: all.some(low) ? "text-red-800" : undefined }, { label: "Perkiraan nilai stok", value: rp(Math.round(sum(all, (p) => p.stock * p.price))) }]} />}
          <div className="panel">
            {all.length > 0 && <label className="flex h-14 items-center gap-2.5 border-b border-slate-200 px-5 text-slate-500"><SearchIcon /><input className="h-full w-full bg-transparent text-base text-slate-900 outline-none" placeholder="Cari nama, kode, atau lokasi" aria-label="Cari sparepart" value={query} onChange={(e) => setQuery(e.target.value)} /></label>}
            <ul className="rows">
              {rows.map((p) => (
                <li key={p.id} className="grid gap-x-5 gap-y-3 px-4 py-3.5 md:grid-cols-[1fr_auto_auto] md:items-center md:px-5">
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    <div className="min-w-0"><p className="flex flex-wrap items-center gap-2"><strong className="text-[17px] text-slate-900">{p.name}</strong>{low(p) && <span className="status red">{p.stock === 0 ? "Habis" : "Menipis"}</span>}</p>
                      <p className="text-sm">{[p.code, p.location, p.price > 0 && `${rp(p.price)} per ${p.unit}`, p.min_stock > 0 && `minimum ${num(p.min_stock)}`].filter(Boolean).join(", ") || "Belum ada keterangan"}</p></div>
                    <p className="shrink-0 text-right text-lg font-semibold text-slate-900 tabular-nums md:hidden">{num(p.stock)} <span className="text-sm font-normal">{p.unit}</span></p>
                  </div>
                  <p className="text-right text-lg font-semibold text-slate-900 tabular-nums max-md:hidden">{num(p.stock)} <span className="text-sm font-normal">{p.unit}</span></p>
                  <div className="flex items-center max-md:-mx-1">
                    <button className="btn btn-quiet mr-1 px-4" onClick={() => setSheet({ kind: "masuk", part: p })}><PlusIcon /> Masuk</button>
                    <button className="btn btn-quiet mr-1 px-4" disabled={p.stock === 0} onClick={() => setSheet({ kind: "keluar", part: p })}><MinusIcon /> Keluar</button>
                    <button className="icon-btn" onClick={() => setSheet({ kind: "form", part: p })} aria-label={`Ubah ${p.name}`} title="Ubah"><PencilIcon /></button>
                    {user.role === "admin" && <button className="icon-btn hover:bg-red-50 hover:text-red-700" onClick={() => remove(p)} aria-label={`Hapus ${p.name}`} title="Hapus"><TrashIcon /></button>}
                  </div>
                </li>
              ))}
            </ul>
            <ListState loading={!parts.data} error={parts.error} empty={!rows.length} text={all.length ? "Sparepart tidak ditemukan." : "Belum ada sparepart. Tambahkan yang pertama."} />
          </div>
        </>
      )}
      {view === "opname" && (parts.data ? <Opname parts={all} onSaved={(msg) => { saved(msg); setView("riwayat"); }} onUnauthorized={onUnauthorized} /> : <div className="panel"><ListState loading error={parts.error} empty={false} text="" /></div>)}
      {view === "riwayat" && <History {...ctx} onChanged={parts.reload} />}

      {sheet?.kind === "form" && <PartForm part={sheet.part} onClose={() => setSheet(null)} onSaved={saved} onUnauthorized={onUnauthorized} />}
      {sheet && sheet.kind !== "form" && <MoveForm kind={sheet.kind} part={sheet.part} onClose={() => setSheet(null)} onSaved={saved} onUnauthorized={onUnauthorized} />}
    </>
  );
}

function PartForm({ part, onClose, onSaved, onUnauthorized }: { part: Part | null; onClose: () => void; onSaved: (msg: string) => void; onUnauthorized: () => void }) {
  const [f, setF] = useState({ name: part?.name ?? "", code: part?.code ?? "", unit: part?.unit ?? "pcs", location: part?.location ?? "", min_stock: part ? String(part.min_stock) : "", price: part?.price ? String(part.price) : "", stock: "" });
  const submit = async () => {
    const body = { ...f, min_stock: Number(f.min_stock || 0), price: Number(f.price || 0), stock: Number(f.stock || 0) };
    await (part ? send("PUT", `/parts/${part.id}`, body) : send("POST", "/parts", body));
    onSaved(part ? "Sparepart diperbarui" : "Sparepart ditambahkan");
  };
  return (
    <Modal title={part ? `Ubah ${part.name}` : "Tambah sparepart"} onClose={onClose}>
      <SheetForm submit={submit} label="Simpan" onClose={onClose} onUnauthorized={onUnauthorized}>
        <Field label="Nama sparepart" full><input className="field" required maxLength={80} autoComplete="off" placeholder="mis. Oli mesin 10W-40" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Kode (opsional)"><input className="field" maxLength={40} autoComplete="off" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /></Field>
        <Field label="Satuan"><input className="field" required maxLength={15} list="satuan" autoComplete="off" value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value })} /><datalist id="satuan">{["pcs", "liter", "botol", "set", "pasang", "meter"].map((u) => <option key={u} value={u} />)}</datalist></Field>
        {!part && <Field label="Stok saat ini" hint="Barang yang sudah dimiliki. Tidak dihitung sebagai pengeluaran."><input className="field" type="number" inputMode="decimal" min={0} step={0.01} placeholder="0" value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value })} /></Field>}
        <Field label="Stok minimum" hint="Diberi tanda bila stok mencapai angka ini."><input className="field" type="number" inputMode="decimal" min={0} step={0.01} placeholder="0" value={f.min_stock} onChange={(e) => setF({ ...f, min_stock: e.target.value })} /></Field>
        <Field label="Harga per satuan (opsional)"><Money value={f.price} onChange={(price) => setF({ ...f, price })} /></Field>
        <Field label="Lokasi simpan (opsional)"><input className="field" maxLength={60} placeholder="mis. Rak A" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></Field>
      </SheetForm>
    </Modal>
  );
}

function MoveForm({ kind, part, onClose, onSaved, onUnauthorized }: { kind: "masuk" | "keluar"; part: Part; onClose: () => void; onSaved: (msg: string) => void; onUnauthorized: () => void }) {
  const [f, setF] = useState({ qty: "", unit_cost: part.price ? String(part.price) : "", date: today(), method: "Tunai" as Method, note: "" });
  const total = Math.round(Number(f.qty) * Number(f.unit_cost));
  const submit = async () => {
    await send("POST", `/parts/${part.id}/moves`, { ...f, kind, qty: Number(f.qty), unit_cost: Number(f.unit_cost || 0) });
    onSaved(kind === "masuk" ? "Stok masuk dicatat" : "Stok keluar dicatat");
  };
  return (
    <Modal title={`${kind === "masuk" ? "Stok masuk" : "Stok keluar"}: ${part.name}`} onClose={onClose} wide={false}>
      <SheetForm submit={submit} label="Simpan" onClose={onClose} onUnauthorized={onUnauthorized}>
        <Field label={`Jumlah (${part.unit})`} hint={`Stok sekarang ${num(part.stock)}`}><input className="field" type="number" inputMode="decimal" required min={0.01} step={0.01} max={kind === "keluar" ? part.stock : undefined} value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} /></Field>
        <Field label="Tanggal"><PastDate value={f.date} onChange={(date) => setF({ ...f, date })} /></Field>
        {kind === "masuk" && <><Field label="Harga per satuan"><Money value={f.unit_cost} onChange={(unit_cost) => setF({ ...f, unit_cost })} /></Field><Field label="Cara bayar"><MethodSelect value={f.method} onChange={(method) => setF({ ...f, method })} /></Field></>}
        <Field label="Keterangan (opsional)" full><input className="field" maxLength={200} placeholder={kind === "masuk" ? "mis. nama toko" : "mis. dipakai di jalan"} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></Field>
        <p className="text-sm sm:col-span-2">{kind === "keluar" ? "Untuk servis unit, catat dari halaman Perbaikan supaya terhubung ke mobilnya." : total > 0 ? <>Masuk ke Pembukuan sebagai pengeluaran <strong className="text-slate-900">{rp(total)}</strong>.</> : "Tanpa harga, pembelian ini tidak masuk ke Pembukuan."}</p>
      </SheetForm>
    </Modal>
  );
}

function Opname({ parts, onSaved, onUnauthorized }: { parts: Part[]; onSaved: (msg: string) => void; onUnauthorized: () => void }) {
  const [counted, setCounted] = useState<Record<number, string>>({});
  const [date, setDate] = useState(today());
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const filled = parts.filter((p) => (counted[p.id] ?? "") !== "");
  const diff = (p: Part) => Math.round((Number(counted[p.id]) - p.stock) * 100) / 100;
  const off = filled.filter((p) => diff(p) !== 0);
  if (!parts.length) return <div className="panel"><p className="empty-state">Belum ada sparepart untuk dihitung.</p></div>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (off.length && !window.confirm(`${off.length} sparepart berbeda dari catatan. Stok akan disesuaikan dengan hasil hitung. Lanjutkan?`)) return;
    setBusy(true);
    setError("");
    try {
      await send("POST", "/part-moves", { date, note, items: filled.map((p) => ({ part_id: p.id, counted: Number(counted[p.id]) })) });
      onSaved(`Opname ${filled.length} sparepart disimpan`);
    } catch (err) {
      if (err instanceof UnauthorizedError) return onUnauthorized();
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <form className="panel" onSubmit={submit}>
      <p className="px-5 py-4">Hitung barang di gudang, lalu isi jumlahnya. Baris yang dikosongkan tidak diubah.</p>
      <ul className="rows border-t border-slate-200">
        {parts.map((p) => {
          const has = (counted[p.id] ?? "") !== "", d = has ? diff(p) : 0;
          return (
            <li key={p.id} className="grid grid-cols-[1fr_7rem] items-center gap-x-4 px-4 py-3 md:grid-cols-[1fr_9rem_8rem] md:px-5">
              <label htmlFor={`hitung-${p.id}`} className="min-w-0"><strong className="block text-slate-900">{p.name}</strong><span className="text-sm">Tercatat {num(p.stock)} {p.unit}{p.location && `, ${p.location}`}</span>{has && <span className={`block text-sm font-medium md:hidden ${d ? "text-red-800" : "text-brand-800"}`}>{d ? `Selisih ${signed(d)}` : "Sesuai"}</span>}</label>
              <span className={`text-right font-medium tabular-nums max-md:hidden ${d ? "text-red-800" : "text-brand-800"}`}>{has && (d ? `Selisih ${signed(d)}` : "Sesuai")}</span>
              <input id={`hitung-${p.id}`} className="field text-right" type="number" inputMode="decimal" min={0} step={0.01} placeholder="Hasil" value={counted[p.id] ?? ""} onChange={(e) => setCounted({ ...counted, [p.id]: e.target.value })} />
            </li>
          );
        })}
      </ul>
      <div className="grid gap-4 border-t border-slate-200 p-4 sm:grid-cols-[12rem_1fr_auto] sm:items-end md:px-5">
        <Field label="Tanggal opname"><PastDate value={date} onChange={setDate} /></Field>
        <Field label="Keterangan (opsional)"><input className="field" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <button className="btn btn-primary h-12" disabled={busy || !filled.length}>{busy ? "Menyimpan..." : filled.length ? `Simpan ${filled.length} hasil hitung` : "Simpan hasil hitung"}</button>
      </div>
      {error && <p className="form-error m-4 mt-0" role="alert">{error}</p>}
    </form>
  );
}

const kindName = { masuk: "Masuk", keluar: "Keluar", opname: "Opname" };
function History({ user, flash, onUnauthorized, onChanged }: FrameContext & { onChanged: () => void }) {
  const [month, setMonth] = useState(today().slice(0, 7));
  const { data, error, reload } = useLoad<PartMove[]>(`/part-moves?month=${month}`, onUnauthorized);
  const undo = async (m: PartMove) => {
    if (!window.confirm(`Batalkan catatan ${m.part.name} ${signed(m.qty)} ${m.part.unit}? Stok dikembalikan${m.unit_cost > 0 ? " dan pengeluarannya dihapus dari Pembukuan" : ""}.`)) return;
    try {
      await send("DELETE", `/part-moves/${m.id}`);
      flash("Catatan stok dibatalkan");
      reload();
      onChanged();
    } catch (err) {
      if (err instanceof UnauthorizedError) return onUnauthorized();
      flash(errorText(err));
    }
  };
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><Period value={month} onChange={setMonth} />
        {!!data?.length && <button className="btn btn-quiet" onClick={() => downloadCsv(`stok-${month}.csv`, [["Tanggal", "Sparepart", "Jenis", "Stok sebelum", "Perubahan", "Stok sesudah", "Satuan", "Harga satuan", "Keterangan", "Dicatat oleh"], ...[...data].reverse().map((m) => [m.date, m.part.name, kindName[m.kind], m.system_qty, m.qty, m.system_qty + m.qty, m.part.unit, m.unit_cost, m.note, m.created_by])])}>Unduh untuk Excel</button>}</div>
      <div className="panel">
        <ul className="rows">
          {(data ?? []).map((m) => (
            <li key={m.id} className="flex items-center gap-4 px-4 py-3 md:px-5">
              <div className="min-w-0 flex-1"><p className="flex flex-wrap items-center gap-2"><strong className="text-slate-900">{m.part.name}</strong><span className={`status ${m.kind === "opname" ? "amber" : "gray"}`}>{m.maintenance_id ? "Perbaikan" : kindName[m.kind]}</span></p>
                <p className="text-sm break-words">{day(m.date)}, oleh {m.created_by}{m.note && `. ${m.note}`}</p></div>
              <p className="text-right tabular-nums"><strong className={m.qty < 0 ? "text-red-800" : "text-slate-900"}>{m.qty === 0 ? "Sesuai" : `${signed(m.qty)} ${m.part.unit}`}</strong><span className="block text-sm">{num(m.system_qty)} ke {num(m.system_qty + m.qty)}</span></p>
              {user.role === "admin" && (m.maintenance_id ? <span className="w-11 max-sm:hidden" /> : <button className="icon-btn hover:bg-red-50 hover:text-red-700" onClick={() => undo(m)} aria-label={`Batalkan catatan ${m.part.name}`} title="Batalkan"><TrashIcon /></button>)}
            </li>
          ))}
        </ul>
        <ListState loading={!data} error={error} empty={!data?.length} text="Belum ada perubahan stok di bulan ini." />
      </div>
    </>
  );
}

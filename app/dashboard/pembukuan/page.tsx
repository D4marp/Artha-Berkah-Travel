"use client";

import { useMemo, useState } from "react";
import { DashboardFrame, type FrameContext } from "@/components/dashboard/frame";
import { Field, Figures, ListState, MethodSelect, Modal, Money, PastDate, Period, Segment, SheetForm, day, downloadCsv, errorText, monthName, rp, send, sum, useLoad } from "@/components/dashboard/ui";
import { PencilIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { UnauthorizedError } from "@/lib/api";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, today, type Kind, type Method, type RecapRow, type Transaction } from "@/lib/ops";

type View = "semua" | Kind | "tahun";
const source = (t: Transaction) => (t.booking_id ? "Booking" : t.maintenance_id ? "Perbaikan" : t.move_id ? "Sparepart" : "");
const only = <T extends { kind: Kind }>(rows: T[], kind: Kind) => rows.filter((r) => r.kind === kind);
const kindName = { masuk: "Pemasukan", keluar: "Pengeluaran" };
const tone = (n: number) => (n < 0 ? "text-red-800" : "text-brand-800");

export default function PembukuanPage() {
  return (
    <DashboardFrame active="pembukuan" title="Pembukuan" subtitle="Uang masuk dan keluar perusahaan, dicatat pada tanggal uangnya diterima atau dibayar.">
      {(ctx) => (ctx.user.role === "admin" ? <Manager {...ctx} /> : <p className="panel p-6">Halaman ini khusus administrator.</p>)}
    </DashboardFrame>
  );
}

function Manager({ flash, onUnauthorized }: FrameContext) {
  const [view, setView] = useState<View>("semua");
  const [month, setMonth] = useState(today().slice(0, 7));
  const [year, setYear] = useState(today().slice(0, 4));
  const list = useLoad<Transaction[]>(view === "tahun" ? null : `/finance?month=${month}`, onUnauthorized);
  const [editing, setEditing] = useState<Transaction | Kind | null>(null);
  const all = useMemo(() => list.data ?? [], [list.data]);
  const rows = view === "masuk" || view === "keluar" ? only(all, view) : all;
  const income = sum(only(all, "masuk"), (t) => t.amount), expense = sum(only(all, "keluar"), (t) => t.amount);
  const saved = (msg: string) => { setEditing(null); flash(msg); list.reload(); };

  const remove = async (t: Transaction) => {
    if (!window.confirm(`Hapus catatan ${t.category} ${rp(t.amount)}? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await send("DELETE", `/finance/${t.id}`);
      saved("Catatan dihapus");
    } catch (err) {
      if (err instanceof UnauthorizedError) return onUnauthorized();
      flash(errorText(err));
    }
  };
  const download = () => downloadCsv(`pembukuan-${month}.csv`, [
    ["Tanggal", "Jenis", "Kategori", "Keterangan", "Cara bayar", "Masuk", "Keluar", "Dicatat oleh"],
    ...[...all].reverse().map((t) => [t.date, kindName[t.kind], t.category, t.description, t.method, t.kind === "masuk" ? t.amount : 0, t.kind === "keluar" ? t.amount : 0, t.created_by]),
    ["", "", "", "Total", "", income, expense, ""], ["", "", "", "Selisih", "", income - expense, "", ""],
  ]);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="max-w-full overflow-x-auto max-sm:w-full"><Segment label="Tampilan" value={view} onChange={setView} options={[["semua", "Semua"], ["masuk", "Masuk"], ["keluar", "Keluar"], ["tahun", "Setahun"]]} /></div>
        {view === "tahun" ? <Period value={year} onChange={setYear} /> : <Period value={month} onChange={setMonth} />}
        <div className="flex gap-2 max-sm:w-full sm:ml-auto">
          <button className="btn btn-primary max-sm:flex-1" onClick={() => setEditing("masuk")}><PlusIcon /> Pemasukan</button>
          <button className="btn btn-quiet max-sm:flex-1" onClick={() => setEditing("keluar")}><PlusIcon /> Pengeluaran</button>
        </div>
      </div>

      {view === "tahun" ? <Recap year={year} onUnauthorized={onUnauthorized} onOpen={(m) => { setMonth(m); setView("semua"); }} /> : (
        <>
          {list.data && <Figures items={[{ label: "Pemasukan", value: rp(income) }, { label: "Pengeluaran", value: rp(expense) }, { label: "Selisih", value: rp(income - expense), tone: tone(income - expense) }]} />}
          {all.length > 0 && <div className="mb-5 grid gap-5 md:grid-cols-2">{(["masuk", "keluar"] as const).filter((k) => view === "semua" || view === k).map((k) => <Categories key={k} kind={k} rows={only(all, k).map((t) => ({ category: t.category, total: t.amount }))} />)}</div>}
          <section className="panel">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <h2 className="text-lg">Rincian {monthName(month)}</h2>
              {all.length > 0 && <button className="btn btn-quiet" onClick={download}>Unduh untuk Excel</button>}
            </div>
            <ul className="rows border-t border-slate-200">
              {rows.map((t) => (
                <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3">
                  <div className="min-w-0 flex-1 basis-52">
                    <p className="flex flex-wrap items-center gap-2"><strong className="text-slate-900">{t.category}</strong>{source(t) && <span className="status gray">Dari {source(t)}</span>}</p>
                    {t.description && <p className="break-words">{t.description}</p>}
                    <p className="text-sm text-slate-500">{day(t.date)}, {t.method}, oleh {t.created_by}</p>
                  </div>
                  <strong className={`ml-auto tabular-nums ${t.kind === "masuk" ? "text-brand-800" : "text-red-800"}`}>{t.kind === "masuk" ? "+" : "-"}{rp(t.amount)}</strong>
                  {source(t) ? <span className="w-[88px] max-sm:hidden" /> : (
                    <span className="flex"><button className="icon-btn" onClick={() => setEditing(t)} aria-label={`Ubah ${t.category} ${rp(t.amount)}`} title="Ubah"><PencilIcon /></button>
                      <button className="icon-btn hover:bg-red-50 hover:text-red-700" onClick={() => remove(t)} aria-label={`Hapus ${t.category} ${rp(t.amount)}`} title="Hapus"><TrashIcon /></button></span>
                  )}
                </li>
              ))}
            </ul>
            <ListState loading={!list.data} error={list.error} empty={!rows.length} text={`Belum ada ${view === "semua" ? "catatan" : kindName[view].toLowerCase()} di bulan ini.`} />
          </section>
          <p className="mt-4 text-sm text-slate-500">Catatan bertanda Booking, Perbaikan, atau Sparepart dibuat otomatis. Mengubahnya dari halaman masing-masing.</p>
        </>
      )}

      {editing && <TransactionForm initial={editing} onClose={() => setEditing(null)} onUnauthorized={onUnauthorized} onSaved={(msg, date) => { if (view === "tahun") setView("semua"); setMonth(date.slice(0, 7)); saved(msg); }} />}
    </>
  );
}

function Categories({ kind, rows }: { kind: Kind; rows: { category: string; total: number }[] }) {
  const totals = [...rows.reduce((m, r) => m.set(r.category, (m.get(r.category) ?? 0) + r.total), new Map<string, number>())].sort((a, b) => b[1] - a[1]);
  return (
    <section className="panel">
      <h2 className="px-5 pt-4 pb-3 text-lg">{kindName[kind]} per kategori</h2>
      <table className="table"><tbody>{totals.map(([c, n]) => <tr key={c}><td className="text-slate-600">{c}</td><td className="font-medium">{rp(n)}</td></tr>)}{!totals.length && <tr><td className="text-slate-500">Belum ada catatan.</td></tr>}</tbody></table>
    </section>
  );
}

function Recap({ year, onUnauthorized, onOpen }: { year: string; onUnauthorized: () => void; onOpen: (month: string) => void }) {
  const { data, error } = useLoad<RecapRow[]>(`/finance/recap?year=${year}`, onUnauthorized);
  if (!data) return <div className="panel"><ListState loading error={error} empty={false} text="" /></div>;
  const of = (kind: Kind, month?: number) => sum(data.filter((r) => r.kind === kind && (!month || r.month === month)), (r) => r.total);
  const months = Array.from({ length: 12 }, (_, i) => ({ id: `${year}-${String(i + 1).padStart(2, "0")}`, income: of("masuk", i + 1), expense: of("keluar", i + 1) }));
  const income = of("masuk"), expense = of("keluar");
  return (
    <>
      <Figures items={[{ label: `Pemasukan ${year}`, value: rp(income) }, { label: `Pengeluaran ${year}`, value: rp(expense) }, { label: "Selisih", value: rp(income - expense), tone: tone(income - expense) }]} />
      <section className="panel mb-5">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><h2 className="text-lg">Rekap per bulan</h2>
          <button className="btn btn-quiet" onClick={() => downloadCsv(`rekap-${year}.csv`, [["Bulan", "Pemasukan", "Pengeluaran", "Selisih"], ...months.map((m) => [monthName(m.id), m.income, m.expense, m.income - m.expense]), ["Total", income, expense, income - expense]])}>Unduh untuk Excel</button></div>
        <ul className="rows border-t border-slate-200 sm:hidden">
          {months.map((m) => (
            <li key={m.id}><button className="flex w-full items-center justify-between gap-4 px-5 py-3 text-left" onClick={() => onOpen(m.id)}>
              <span className="min-w-0"><strong className="block text-slate-900">{monthName(m.id).split(" ")[0]}</strong><span className="text-sm">{m.income || m.expense ? `Masuk ${rp(m.income)}, keluar ${rp(m.expense)}` : "Belum ada catatan"}</span></span>
              {(m.income > 0 || m.expense > 0) && <span className={`shrink-0 font-semibold tabular-nums ${tone(m.income - m.expense)}`}>{rp(m.income - m.expense)}</span>}
            </button></li>
          ))}
        </ul>
        <div className="overflow-x-auto max-sm:hidden" tabIndex={0} role="region" aria-label={`Rekap ${year}`}>
          <table className="table"><thead><tr><th>Bulan</th><th>Pemasukan</th><th>Pengeluaran</th><th>Selisih</th></tr></thead>
            <tbody>{months.map((m) => <tr key={m.id}><td><button className="link" onClick={() => onOpen(m.id)}>{monthName(m.id).split(" ")[0]}</button></td><td>{rp(m.income)}</td><td>{rp(m.expense)}</td><td className={`font-medium ${m.income === m.expense ? "" : tone(m.income - m.expense)}`}>{rp(m.income - m.expense)}</td></tr>)}</tbody>
            <tfoot><tr className="font-semibold"><td>Total</td><td>{rp(income)}</td><td>{rp(expense)}</td><td>{rp(income - expense)}</td></tr></tfoot></table>
        </div>
      </section>
      {data.length > 0 && <div className="grid gap-5 md:grid-cols-2">{(["masuk", "keluar"] as const).map((k) => <Categories key={k} kind={k} rows={only(data, k)} />)}</div>}
    </>
  );
}

function TransactionForm({ initial, onClose, onSaved, onUnauthorized }: { initial: Transaction | Kind; onClose: () => void; onSaved: (msg: string, date: string) => void; onUnauthorized: () => void }) {
  const old = typeof initial === "string" ? null : initial;
  const kind: Kind = old ? old.kind : (initial as Kind);
  const [f, setF] = useState({ date: old?.date ?? today(), category: old?.category ?? "", description: old?.description ?? "", amount: old ? String(old.amount) : "", method: old?.method ?? ("Tunai" as Method) });
  const submit = async () => {
    const body = { ...f, kind, amount: Number(f.amount) };
    await (old ? send("PUT", `/finance/${old.id}`, body) : send("POST", "/finance", body));
    onSaved(old ? "Catatan diperbarui" : `${kindName[kind]} dicatat`, f.date);
  };
  return (
    <Modal title={`${old ? "Ubah" : "Catat"} ${kindName[kind].toLowerCase()}`} onClose={onClose} wide={false}>
      <SheetForm submit={submit} label="Simpan" onClose={onClose} onUnauthorized={onUnauthorized}>
        <Field label="Jumlah" full><Money required value={f.amount} onChange={(amount) => setF({ ...f, amount })} /></Field>
        <Field label="Kategori" full><select className="field" required value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}><option value="" disabled>Pilih kategori</option>{(kind === "masuk" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Tanggal"><PastDate value={f.date} onChange={(date) => setF({ ...f, date })} /></Field>
        <Field label="Cara bayar"><MethodSelect value={f.method} onChange={(method) => setF({ ...f, method })} /></Field>
        <Field label="Keterangan (opsional)" full><input className="field" maxLength={200} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      </SheetForm>
      {!old && <p className="mt-4 text-sm text-slate-500">{kind === "masuk" ? "DP dan pelunasan booking dicatat dari halaman Booking, supaya tidak terhitung dua kali." : "Biaya servis dan pembelian sparepart dicatat dari halaman Perbaikan dan Sparepart, supaya tidak terhitung dua kali."}</p>}
    </Modal>
  );
}

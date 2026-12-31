"use client";

import { useCallback, useMemo, useState } from "react";
import { DashboardFrame, type FrameContext } from "@/components/dashboard/frame";
import { CarFields, Field, Figures, ListState, MethodSelect, Modal, Money, PastDate, Period, Segment, SheetForm, clock, day, daysBetween, downloadCsv, errorText, monthName, plateList, rp, send, sum, useLoad } from "@/components/dashboard/ui";
import { PencilIcon, PlusIcon, TrashIcon, WhatsAppIcon } from "@/components/icons";
import { BRAND_NAME } from "@/data/business";
import type { Car } from "@/data/cars";
import { UnauthorizedError } from "@/lib/api";
import { fromApi, type ApiCar } from "@/lib/cars";
import { BOOKING_STATUS, today, type Booking, type Maintenance, type Method, type Transaction } from "@/lib/ops";
import { dailyPrice } from "@/lib/rental";

type View = "aktif" | "bulan" | "kalender";
type Status = Booking["status"];

const nowLocal = () => new Date().toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }).replace(" ", "T").slice(0, 16);
const span = (b: Booking) => (b.start_at.slice(0, 10) === b.end_at.slice(0, 10) ? `${day(b.start_at)}, ${clock(b.start_at)} - ${clock(b.end_at)}` : `${day(b.start_at)} ${clock(b.start_at)} - ${day(b.end_at)} ${clock(b.end_at)}`);
// Booking selesai yang belum lunas ikut tampil di daftar aktif.
const isOpen = (s: Status) => s === "dipesan" || s === "berjalan";

export default function BookingPage() {
  return <DashboardFrame active="booking" title="Booking" subtitle="Jadwal, rute, dan DP setiap unit. Pembayaran otomatis masuk ke Pembukuan.">{(ctx) => <Manager {...ctx} />}</DashboardFrame>;
}

function Manager({ user, flash, onUnauthorized }: FrameContext) {
  const [view, setView] = useState<View>("aktif");
  const [month, setMonth] = useState(today().slice(0, 7));
  const bookings = useLoad<Booking[]>(view === "aktif" ? "/bookings" : `/bookings?month=${month}`, onUnauthorized);
  const service = useLoad<Maintenance[]>("/maintenance", onUnauthorized);
  const catalog = useLoad<ApiCar[]>("/cars", onUnauthorized);
  const [editing, setEditing] = useState<Booking | "new" | null>(null);
  const [paying, setPaying] = useState<Booking | null>(null);

  const cars = useMemo(() => (catalog.data ?? []).map(fromApi), [catalog.data]);
  const rows = bookings.data ?? [], jobs = service.data ?? [];
  const live = rows.filter((b) => b.status !== "batal");
  const saved = (msg: string) => { setEditing(null); setPaying(null); flash(msg); bookings.reload(); };

  const download = () => downloadCsv(`booking-${month}.csv`, [
    ["Mulai", "Selesai", "Pelanggan", "WhatsApp", "Mobil", "Plat nomor", "Driver", "Serah terima", "Rute", "Status", "Total", "Dibayar", "Sisa", "Catatan"],
    ...rows.map((b) => [b.start_at.slice(0, 16).replace("T", " "), b.end_at.slice(0, 16).replace("T", " "), b.customer, b.phone, b.car_name, b.plate, b.with_driver ? b.driver || "Dengan driver" : "Lepas kunci", b.pickup, b.route, BOOKING_STATUS[b.status], b.total, b.paid, b.due, b.notes]),
  ]);
  const remove = async (b: Booking) => {
    if (!window.confirm(`Hapus booking ${b.customer}? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await send("DELETE", `/bookings/${b.id}`);
      saved("Booking dihapus");
    } catch (err) {
      if (err instanceof UnauthorizedError) return onUnauthorized();
      flash(errorText(err));
    }
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Segment label="Tampilan" value={view} onChange={setView} options={[["aktif", "Aktif"], ["bulan", "Per bulan"], ["kalender", "Kalender"]]} />
        {view !== "aktif" && <Period value={month} onChange={setMonth} />}
        <button className="btn btn-primary max-sm:w-full sm:ml-auto" onClick={() => setEditing("new")}><PlusIcon /> Tambah booking</button>
      </div>

      {view !== "kalender" && <Figures items={[{ label: view === "aktif" ? "Booking aktif" : "Booking bulan ini", value: String(view === "aktif" ? rows.filter((b) => isOpen(b.status)).length : live.length) }, { label: "Sudah dibayar", value: rp(sum(rows, (b) => b.paid)) }, { label: "Sisa tagihan", value: rp(sum(rows, (b) => b.due)) }]} />}

      <div className="panel">
        {view === "bulan" && rows.length > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4"><h2 className="text-lg">Booking {monthName(month)}</h2><button className="btn btn-quiet" onClick={download}>Unduh untuk Excel</button></div>}
        {view === "kalender" && bookings.data ? <Timeline month={month} rows={live} jobs={jobs} onOpen={setEditing} /> : view !== "kalender" && (
          <ul className="rows">
            {rows.map((b) => <Row key={b.id} b={b} jobs={jobs} onPay={() => setPaying(b)} onEdit={() => setEditing(b)} onRemove={user.role === "admin" ? () => remove(b) : undefined} />)}
          </ul>
        )}
        <ListState loading={!bookings.data} error={bookings.error} empty={!rows.length && view !== "kalender"} text={view === "aktif" ? "Belum ada booking aktif." : "Tidak ada booking di bulan ini."} />
      </div>

      {editing && <BookingForm booking={editing === "new" ? null : editing} cars={cars} plates={plateList([...rows, ...jobs])} onClose={() => setEditing(null)} onSaved={saved} onUnauthorized={onUnauthorized} />}
      {paying && <PaymentSheet booking={paying} admin={user.role === "admin"} onClose={() => { setPaying(null); bookings.reload(); }} onSaved={saved} onUnauthorized={onUnauthorized} />}
    </>
  );
}

const clash = (b: Booking, jobs: Maintenance[]) => (isOpen(b.status) && b.plate ? jobs.find((j) => j.plate === b.plate && j.date >= b.start_at.slice(0, 10) && j.date <= b.end_at.slice(0, 10)) : undefined);

function Row({ b, jobs, onPay, onEdit, onRemove }: { b: Booking; jobs: Maintenance[]; onPay: () => void; onEdit: () => void; onRemove?: () => void }) {
  const late = isOpen(b.status) && b.end_at.slice(0, 16) < nowLocal();
  const job = clash(b, jobs);
  const rest = b.due;
  const message = `Halo ${b.customer}, ini konfirmasi booking dari ${BRAND_NAME}.\n\nMobil: ${b.car_name}${b.plate ? ` (${b.plate})` : ""}${b.with_driver ? ", dengan driver" : ", lepas kunci"}\nJadwal: ${span(b)} WIB\n${b.pickup ? `Serah terima: ${b.pickup}\n` : ""}Rute: ${b.route}\nTotal: ${rp(b.total)}\nSudah dibayar: ${rp(b.paid)}\nSisa: ${rp(rest)}`;
  return (
    <li className="grid gap-x-5 gap-y-3 px-4 py-4 md:grid-cols-[1fr_auto_auto] md:items-center md:px-5">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2"><strong className="text-[17px] text-slate-900">{b.customer}</strong>
          <span className={`status ${b.status === "berjalan" ? "green" : b.status === "dipesan" ? "amber" : "gray"}`}>{BOOKING_STATUS[b.status]}</span>
          {late && <span className="status red">{b.status === "berjalan" ? "Lewat jadwal kembali" : "Jadwal sudah lewat"}</span>}
          {b.status === "selesai" && rest > 0 && <span className="status red">Belum lunas</span>}
          {job && <span className="status red">Bentrok servis {day(job.date)}</span>}</p>
        <p className="mt-1 text-slate-900">{b.car_name}{b.plate && `, ${b.plate}`}{b.with_driver && `, driver${b.driver ? ` ${b.driver}` : ""}`}</p>
        <p className="text-sm">{span(b)}</p>
        <p className="text-sm break-words">{b.pickup && `${b.pickup}, `}{b.route}</p>
        {b.notes && <p className="mt-1 text-sm text-slate-500 break-words">{b.notes}</p>}
      </div>
      <p className="tabular-nums md:text-right"><strong className="text-slate-900">{rp(b.total)}</strong>
        <span className={`block text-sm ${rest > 0 ? "text-amber-900" : "text-brand-800"}`}>{b.status === "batal" ? (b.paid ? `DP diterima ${rp(b.paid)}` : "Tanpa pembayaran") : rest <= 0 ? "Lunas" : b.paid ? `Dibayar ${rp(b.paid)}, sisa ${rp(rest)}` : "Belum ada DP"}</span></p>
      <div className="flex items-center max-md:-mx-1">
        <button className="btn btn-quiet mr-1" onClick={onPay}>Pembayaran</button>
        {b.phone && b.status !== "batal" && <a className="icon-btn" href={`https://wa.me/${b.phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" aria-label={`Kirim konfirmasi ke ${b.customer}`} title="Kirim konfirmasi WhatsApp"><WhatsAppIcon /></a>}
        <button className="icon-btn" onClick={onEdit} aria-label={`Ubah booking ${b.customer}`} title="Ubah"><PencilIcon /></button>
        {onRemove && <button className="icon-btn hover:bg-red-50 hover:text-red-700" onClick={onRemove} aria-label={`Hapus booking ${b.customer}`} title="Hapus"><TrashIcon /></button>}
      </div>
    </li>
  );
}

// Satu baris per unit, satu kolom per tanggal. Booking yang bertumpuk pada mobil tanpa plat turun ke baris berikutnya.
function Timeline({ month, rows, jobs, onOpen }: { month: string; rows: Booking[]; jobs: Maintenance[]; onOpen: (b: Booking) => void }) {
  const [y, m] = month.split("-").map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const now = today();
  type Bar = { key: string; from: number; to: number; text: string; booking?: Booking };
  const units = new Map<string, Bar[]>();
  const add = (plate: string, car: string, bar: Bar) => { const k = plate ? `${plate}|${car}` : `|${car}`; units.set(k, [...(units.get(k) ?? []), bar]); };
  const col = (iso: string) => Math.min(days, Math.max(1, daysBetween(`${month}-01`, iso) + 1));
  rows.forEach((b) => add(b.plate, b.car_name, { key: `b${b.id}`, from: col(b.start_at), to: col(b.end_at), text: b.customer, booking: b }));
  jobs.filter((j) => j.date.startsWith(month)).forEach((j) => add(j.plate, j.car_name, { key: `m${j.id}`, from: col(j.date), to: col(j.date), text: j.title }));
  // Di layar sempit kalender dibuka pada hari ini, bukan tanggal 1.
  const toToday = useCallback((el: HTMLDivElement | null) => {
    const cell = el?.querySelector<HTMLElement>("[data-today]");
    if (el && cell) el.scrollLeft = cell.offsetLeft - el.clientWidth / 2;
  }, []);
  if (!units.size) return <p className="empty-state">Tidak ada jadwal di bulan ini.</p>;

  return (
    <>
      <div ref={toToday} className="overflow-x-auto" tabIndex={0} role="region" aria-label="Kalender booking">
        <div className="min-w-[1000px]">
          <div className="grid border-b border-slate-200 text-center text-sm text-slate-500" style={{ gridTemplateColumns: `9.5rem repeat(${days}, minmax(0, 1fr))` }}>
            <span className="sticky left-0 z-10 bg-white py-2.5 pl-4 text-left font-medium">Unit</span>
            {Array.from({ length: days }, (_, i) => {
              const current = now === `${month}-${String(i + 1).padStart(2, "0")}`;
              return <span key={i} data-today={current || undefined} className={`py-2.5 tabular-nums ${current ? "bg-slate-900 font-semibold text-white" : ""}`}>{i + 1}</span>;
            })}
          </div>
          {[...units].sort(([a], [b]) => a.split("|")[1].localeCompare(b.split("|")[1])).map(([key, bars]) => {
            const [plate, car] = key.split("|");
            const lanes: number[] = [];
            const placed = bars.sort((a, b) => a.from - b.from).map((bar) => {
              let lane = lanes.findIndex((end) => end < bar.from);
              if (lane < 0) lane = lanes.length;
              lanes[lane] = bar.to;
              return { ...bar, lane };
            });
            return (
              <div key={key} className="grid items-center gap-y-1 border-b border-slate-200 py-2 last:border-0" style={{ gridTemplateColumns: `9.5rem repeat(${days}, minmax(0, 1fr))` }}>
                <p className="sticky left-0 z-10 self-stretch bg-white pr-2 pl-4 text-sm leading-tight" style={{ gridRow: `1 / span ${lanes.length}`, gridColumn: 1 }}><strong className="block text-slate-900">{car}</strong>{plate || "Plat belum diisi"}</p>
                {placed.map((b) => {
                  const style = { gridColumn: `${b.from + 1} / ${b.to + 2}`, gridRow: b.lane + 1 };
                  return b.booking
                    ? <button key={b.key} type="button" style={style} title={`${b.text}: ${span(b.booking)}, ${b.booking.route}`} onClick={() => onOpen(b.booking!)} className={`mx-px h-9 truncate rounded-lg px-2 text-left text-sm font-medium ${b.booking.status === "selesai" ? "bg-slate-200 text-slate-800 hover:bg-slate-300" : "bg-brand-700 text-white hover:bg-brand-800"}`}>{b.text}</button>
                    : <span key={b.key} style={style} title={`Perbaikan: ${b.text}`} className="mx-px flex h-9 items-center truncate rounded-lg bg-amber-200 px-1 text-sm font-medium text-amber-950">{b.text}</span>;
                })}
              </div>
            );
          })}
        </div>
      </div>
      <p className="flex flex-wrap gap-x-5 gap-y-1 border-t border-slate-200 px-4 py-3 text-sm"><span className="flex items-center gap-2"><i className="size-3 rounded bg-brand-700" />Booking aktif</span><span className="flex items-center gap-2"><i className="size-3 rounded bg-slate-300" />Selesai</span><span className="flex items-center gap-2"><i className="size-3 rounded bg-amber-200" />Jadwal perbaikan</span></p>
    </>
  );
}

type BookingDraft = Omit<Booking, "id" | "paid" | "due" | "created_by" | "total"> & { total: string; dp: string; dp_date: string; dp_method: Method };

function BookingForm({ booking, cars, plates, onClose, onSaved, onUnauthorized }: { booking: Booking | null; cars: Car[]; plates: string[]; onClose: () => void; onSaved: (msg: string) => void; onUnauthorized: () => void }) {
  const [f, setF] = useState<BookingDraft>(() => booking
    ? { ...booking, phone: booking.phone.replace(/^62/, "0"), start_at: booking.start_at.slice(0, 16), end_at: booking.end_at.slice(0, 16), total: String(booking.total), dp: "", dp_date: today(), dp_method: "Transfer" }
    : { customer: "", phone: "", car_slug: null, car_name: "", plate: "", with_driver: false, driver: "", start_at: "", end_at: "", pickup: "", route: "", total: "", status: "dipesan", notes: "", dp: "", dp_date: today(), dp_method: "Transfer" });
  const [ownPrice, setOwnPrice] = useState(!!booking);
  // Total dihitung dari harga mobil sampai diisi sendiri.
  const update = (patch: Partial<typeof f>) => setF((prev) => {
    const next = { ...prev, ...patch };
    const car = cars.find((c) => c.slug === next.car_slug);
    if (car && next.car_slug !== prev.car_slug && car.rentalType === "Dengan Sopir") next.with_driver = true;
    if (!ownPrice && !("total" in patch) && car && next.start_at && next.end_at > next.start_at) {
      const hours = (Date.parse(`${next.end_at}Z`) - Date.parse(`${next.start_at}Z`)) / 3_600_000;
      next.total = String(Math.ceil(hours / 24) * dailyPrice(car, next.with_driver ? "Dengan Driver" : "Lepas Kunci"));
    }
    return next;
  });
  const submit = async () => {
    const { dp, dp_date, dp_method, ...rest } = f;
    const body = { ...rest, total: Number(f.total) };
    if (booking) await send("PUT", `/bookings/${booking.id}`, body);
    else await send("POST", "/bookings", { ...body, dp: Number(dp || 0), dp_date, dp_method });
    onSaved(booking ? "Booking diperbarui" : "Booking ditambahkan");
  };
  return (
    <Modal title={booking ? `Ubah booking ${booking.customer}` : "Tambah booking"} onClose={onClose}>
      <SheetForm submit={submit} label={booking ? "Simpan perubahan" : "Simpan booking"} onClose={onClose} onUnauthorized={onUnauthorized}>
        <Field label="Nama pelanggan"><input className="field" required maxLength={80} autoComplete="off" value={f.customer} onChange={(e) => update({ customer: e.target.value })} /></Field>
        <Field label="Nomor WhatsApp (opsional)"><input className="field" type="tel" maxLength={20} autoComplete="off" placeholder="081234567890" value={f.phone} onChange={(e) => update({ phone: e.target.value })} /></Field>
        <CarFields cars={cars} plates={plates} value={f} onChange={(v) => update(v)} />
        <Field label="Mulai"><input type="datetime-local" className="field" required value={f.start_at} onChange={(e) => update({ start_at: e.target.value })} /></Field>
        <Field label="Selesai"><input type="datetime-local" className="field" required min={f.start_at || undefined} value={f.end_at} onChange={(e) => update({ end_at: e.target.value })} /></Field>
        <Field label="Pengemudi"><select className="field" value={f.with_driver ? "ya" : "tidak"} onChange={(e) => update({ with_driver: e.target.value === "ya" })}><option value="tidak">Lepas kunci</option><option value="ya">Dengan driver</option></select></Field>
        {f.with_driver ? <Field label="Nama driver (opsional)"><input className="field" maxLength={80} autoComplete="off" value={f.driver} onChange={(e) => update({ driver: e.target.value })} /></Field> : <span className="hidden sm:block" />}
        <Field label="Rute atau tujuan" full><input className="field" required maxLength={300} placeholder="mis. Semarang - Solo - Yogyakarta" value={f.route} onChange={(e) => update({ route: e.target.value })} /></Field>
        <Field label="Lokasi jemput / serah terima (opsional)" full><input className="field" maxLength={200} value={f.pickup} onChange={(e) => update({ pickup: e.target.value })} /></Field>
        <Field label="Total harga" hint={!booking && !ownPrice && f.total ? "Dihitung dari harga mobil. Bisa diubah." : undefined}><Money required value={f.total} onChange={(total) => { setOwnPrice(true); update({ total }); }} /></Field>
        <Field label="Status"><select className="field" value={f.status} onChange={(e) => update({ status: e.target.value as Status })}>{Object.entries(BOOKING_STATUS).filter(([k]) => booking || k !== "batal").map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        {!booking && <Field label="DP (kosongkan bila belum ada)" full={!Number(f.dp)}><Money value={f.dp} onChange={(dp) => update({ dp })} /></Field>}
        {!booking && Number(f.dp) > 0 && <><Field label="Cara bayar DP"><MethodSelect value={f.dp_method} onChange={(dp_method) => update({ dp_method })} /></Field><Field label="Tanggal DP diterima"><PastDate value={f.dp_date} onChange={(dp_date) => update({ dp_date })} /></Field></>}
        <Field label="Catatan (opsional)" full><textarea className="field h-20" maxLength={500} value={f.notes} onChange={(e) => update({ notes: e.target.value })} /></Field>
      </SheetForm>
    </Modal>
  );
}

function PaymentSheet({ booking, admin, onClose, onSaved, onUnauthorized }: { booking: Booking; admin: boolean; onClose: () => void; onSaved: (msg: string) => void; onUnauthorized: () => void }) {
  const list = useLoad<Transaction[]>(`/bookings/${booking.id}/payments`, onUnauthorized);
  const paid = list.data ? sum(list.data, (t) => (t.kind === "masuk" ? t.amount : -t.amount)) : booking.paid;
  const rest = booking.status === "batal" ? 0 : booking.total - paid;
  const [error, setError] = useState("");
  const [picked, setKind] = useState<"masuk" | "keluar" | null>(null);
  const kind = picked ?? "masuk";
  const [f, setF] = useState({ amount: "", date: today(), method: "Transfer" as Method });
  const canPay = kind === "masuk" ? rest > 0 : admin && paid > 0;

  const remove = async (t: Transaction) => {
    if (!window.confirm(`Hapus catatan ${rp(t.amount)} tanggal ${day(t.date)}? Pembukuan ikut berubah.`)) return;
    try {
      await send("DELETE", `/finance/${t.id}`);
      setError("");
      list.reload();
    } catch (err) {
      if (err instanceof UnauthorizedError) return onUnauthorized();
      setError(errorText(err));
    }
  };

  return (
    <Modal title={`Pembayaran ${booking.customer}`} onClose={onClose} wide={false}>
      <dl className="grid grid-cols-3 gap-3 tabular-nums">{[["Total", booking.total], ["Dibayar", paid], ["Sisa", rest]].map(([k, v]) => <div key={k}><dt className="text-sm text-slate-500">{k}</dt><dd className="font-semibold text-slate-900">{rp(Number(v))}</dd></div>)}</dl>
      <ul className="rows my-5 border-y border-slate-200">
        {(list.data ?? []).map((t) => (
          <li key={t.id} className="flex min-h-14 items-center gap-3 py-1.5">
            <p className="min-w-0 flex-1 text-sm"><span className="block text-slate-900">{t.kind === "masuk" ? t.description.split(" booking #")[0] : "Pengembalian"}</span>{day(t.date)}, {t.method}</p>
            <strong className={`tabular-nums ${t.kind === "masuk" ? "text-slate-900" : "text-red-800"}`}>{t.kind === "keluar" && "-"}{rp(t.amount)}</strong>
            {admin && <button type="button" className="icon-btn hover:bg-red-50 hover:text-red-700" onClick={() => remove(t)} aria-label={`Hapus pembayaran ${rp(t.amount)}`}><TrashIcon /></button>}
          </li>
        ))}
        {list.data?.length === 0 && <li className="py-4 text-sm text-slate-500">Belum ada pembayaran.</li>}
        {!list.data && <li className="py-4 text-sm text-slate-500">{list.error || "Memuat..."}</li>}
      </ul>
      {error && <p className="form-error mb-4" role="alert">{error}</p>}
      {admin && paid > 0 && rest > 0 && <div className="mb-4"><Segment label="Jenis" value={kind} onChange={setKind} options={[["masuk", "Terima pembayaran"], ["keluar", "Kembalikan uang"]]} /></div>}
      {!list.data ? null : canPay ? (
        <SheetForm submit={async () => { await send("POST", `/bookings/${booking.id}/payments`, { kind, ...f, amount: Number(f.amount) }); onSaved(kind === "masuk" ? "Pembayaran dicatat" : "Pengembalian dicatat"); }} label={kind === "masuk" ? "Catat pembayaran" : "Catat pengembalian"} danger={kind === "keluar"} onClose={onClose} onUnauthorized={onUnauthorized}>
          <Field label={kind === "masuk" ? "Jumlah diterima" : "Jumlah dikembalikan"} full><Money required value={f.amount} onChange={(amount) => setF({ ...f, amount })} />
            <button type="button" className="link mt-2 text-sm" onClick={() => setF({ ...f, amount: String(kind === "masuk" ? rest : paid) })}>Isi {rp(kind === "masuk" ? rest : paid)}</button></Field>
          <Field label="Tanggal"><PastDate value={f.date} onChange={(date) => setF({ ...f, date })} /></Field>
          <Field label="Cara bayar"><MethodSelect value={f.method} onChange={(method) => setF({ ...f, method })} /></Field>
        </SheetForm>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">{booking.status === "batal" ? (paid > 0 ? `Booking ini dibatalkan. ${rp(paid)} masih tercatat diterima.` : "Booking ini sudah dibatalkan.") : "Booking ini sudah lunas."}</p>
          {admin && paid > 0 && <button type="button" className="btn btn-quiet" onClick={() => setKind("keluar")}>Kembalikan uang</button>}
        </div>
      )}
    </Modal>
  );
}

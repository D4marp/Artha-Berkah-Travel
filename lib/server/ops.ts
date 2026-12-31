import "server-only";
import type { PostgrestError } from "@supabase/supabase-js";
import type { Booking, Maintenance, Part, PartMove, RecapRow, Transaction } from "@/lib/ops";
import { ApiError } from "./auth";
import type { Store } from "./store";

type Result<T> = { data: T; error: PostgrestError | null };

// Aturan yang dijaga database diterjemahkan menjadi pesan yang bisa dipahami pengguna.
function check<T>({ data, error }: Result<T>): T {
  if (!error) return data;
  const { code, message } = error;
  if (code === "P0001") throw new ApiError(409, message);
  if (code === "P0002") throw new ApiError(404, message);
  if (code === "23P01") throw new ApiError(409, "Plat nomor ini sudah dibooking pada waktu tersebut. Pilih unit atau jadwal lain.");
  if (code === "23505") throw new ApiError(409, "Nama atau kode sparepart ini sudah ada");
  if (code === "23503" || code === "23001") throw new ApiError(409, message.includes("part_moves") ? "Sparepart ini punya riwayat stok, jadi tidak bisa dihapus" : message.includes("transactions") ? "Booking ini punya catatan pembayaran. Ubah statusnya menjadi Batal, atau hapus pembayarannya dulu." : "Data terkait tidak ditemukan. Muat ulang halaman.");
  if (code === "23514" || code === "22003") throw new ApiError(422, "Ada angka yang di luar batas wajar. Periksa kembali jumlah dan harganya.");
  if (code === "PGRST205" || code === "PGRST202" || code === "42P01") throw new ApiError(503, "Tabel operasional belum dibuat. Jalankan supabase/operasional.sql di Supabase.");
  throw new Error(`Supabase: ${code} ${message}`);
}

// Supabase memberi paling banyak 1.000 baris per permintaan. Diambil sampai habis supaya total tidak pernah kurang.
async function all<T>(page: (from: number, to: number) => PromiseLike<Result<unknown[] | null>>): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const part = check(await page(rows.length, rows.length + 999)) ?? [];
    rows.push(...(part as T[]));
    if (part.length < 1000) return rows;
  }
}

export type Range = { from: string; to: string };

export function ops({ db }: Store) {
  if (!db) throw new ApiError(503, "Fitur ini membutuhkan Supabase. Isi SUPABASE_URL dan SUPABASE_SECRET_KEY.");
  const rpc = async (name: string, args: Record<string, unknown>) => check(await db.rpc(name, args));
  return {
    // Tanpa rentang: yang belum selesai, ditambah yang sudah selesai tetapi belum lunas supaya tagihannya tidak terlupa.
    listBookings: (r?: Range) => all<Booking>((a, b) => {
      const q = db.from("booking_list").select("*");
      return (r ? q.lt("start_at", r.to).gte("end_at", r.from) : q.or("status.in.(dipesan,berjalan),and(status.eq.selesai,due.gt.0)")).order("start_at").order("id").range(a, b);
    }),
    saveBooking: (id: number | null, data: object, by: string) => rpc("booking_save", { p_id: id, p: data, p_by: by }) as Promise<number>,
    async deleteBooking(id: number) {
      return (check(await db.from("bookings").delete().eq("id", id).select("id")) ?? []).length > 0;
    },
    payBooking: (id: number, p: { kind: string; amount: number; date: string; method: string; note: string }, by: string) => rpc("booking_pay", { p_id: id, p_kind: p.kind, p_amount: p.amount, p_date: p.date, p_method: p.method, p_note: p.note, p_by: by }) as Promise<number>,
    async bookingPayments(id: number) {
      return check(await db.from("transactions").select("*").eq("booking_id", id).order("date").order("id")) as Transaction[];
    },

    listTransactions: (r: Range) => all<Transaction>((a, b) => db.from("transactions").select("*").gte("date", r.from).lt("date", r.to).order("date", { ascending: false }).order("id", { ascending: false }).range(a, b)),
    async getTransaction(id: number) {
      return check(await db.from("transactions").select("*").eq("id", id).maybeSingle()) as Transaction | null;
    },
    async createTransaction(row: object) {
      return check(await db.from("transactions").insert(row).select("*").single()) as Transaction;
    },
    // Baris yang berasal dari booking, perbaikan, atau pembelian tidak ikut berubah.
    async updateTransaction(id: number, row: object) {
      return check(await db.from("transactions").update(row).eq("id", id).is("booking_id", null).is("maintenance_id", null).is("move_id", null).select("*").maybeSingle()) as Transaction | null;
    },
    async deleteTransaction(id: number) {
      return (check(await db.from("transactions").delete().eq("id", id).is("booking_id", null).is("maintenance_id", null).is("move_id", null).select("id")) ?? []).length > 0;
    },
    unpayBooking: (id: number) => rpc("booking_unpay", { p_tx: id }),
    recap: (year: number) => rpc("finance_recap", { p_year: year }) as Promise<RecapRow[]>,

    // Tanpa rentang: yang masih terjadwal atau dikerjakan. Dengan rentang: menurut tanggal selesai, sama seperti biayanya di pembukuan.
    async listMaintenance(r?: Range): Promise<Maintenance[]> {
      type Row = Omit<Maintenance, "parts"> & { part_moves: { part_id: number; qty: number; parts: { name: string; unit: string } }[] };
      const rows = await all<Row>((a, b) => {
        const q = db.from("maintenance").select("*, part_moves(part_id, qty, parts(name, unit))");
        return (r ? q.or(`and(done_on.gte.${r.from},done_on.lt.${r.to}),and(done_on.is.null,date.gte.${r.from},date.lt.${r.to})`).order("done_on", { ascending: false, nullsFirst: true }).order("date", { ascending: false }) : q.in("status", ["dijadwalkan", "dikerjakan"]).order("date")).order("id").range(a, b);
      });
      return rows.map(({ part_moves, ...m }) => ({ ...m, parts: part_moves.map((p) => ({ part_id: p.part_id, qty: -p.qty, ...p.parts })) }));
    },
    saveMaintenance: (id: number | null, data: object, parts: object[], by: string) => rpc("maintenance_save", { p_id: id, p: data, p_parts: parts, p_by: by }) as Promise<number>,
    deleteMaintenance: (id: number) => rpc("maintenance_delete", { p_id: id }),

    listParts: () => all<Part>((a, b) => db.from("parts").select("id,code,name,unit,location,min_stock,stock,price").order("name").order("id").range(a, b)),
    createPart: (data: object, by: string) => rpc("part_create", { p: data, p_by: by }) as Promise<number>,
    async updatePart(id: number, row: object) {
      return (check(await db.from("parts").update(row).eq("id", id).select("id")) ?? []).length > 0;
    },
    async deletePart(id: number) {
      return (check(await db.from("parts").delete().eq("id", id).select("id")) ?? []).length > 0;
    },
    listMoves: (r: Range) => all<PartMove>((a, b) => db.from("part_moves").select("*, part:parts(name, unit)").gte("date", r.from).lt("date", r.to).order("date", { ascending: false }).order("id", { ascending: false }).range(a, b)),
    movePart: (id: number, m: { kind: string; date: string; qty: number; unit_cost: number; method: string; note: string }, by: string) => rpc("part_move", { p_part: id, p_kind: m.kind, p_date: m.date, p_qty: m.qty, p_unit_cost: m.unit_cost, p_method: m.method, p_note: m.note, p_by: by }) as Promise<number>,
    undoMove: (id: number) => rpc("part_move_undo", { p_id: id }),
    opname: (date: string, items: object[], note: string, by: string) => rpc("part_opname", { p_date: date, p_items: items, p_note: note, p_by: by }) as Promise<number>,
  };
}

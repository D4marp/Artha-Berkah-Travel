import "server-only";
import type { Car } from "@/data/cars";
import { BOOKING_STATUS, EXPENSE_CATEGORIES, INCOME_CATEGORIES, MAINTENANCE_STATUS, METHODS, monthRange, today, type Kind } from "@/lib/ops";
import { ApiError } from "./auth";

const fail = (message: string): never => {
  throw new ApiError(422, message);
};
const CONTROL = /[\u0000-\u001f\u007f-\u009f]/;

export function text(value: unknown, label: string, max: number, min = 1) {
  const s = typeof value === "string" ? value.trim() : "";
  const n = [...s].length;
  if (n < min || n > max) fail(min ? `${label} wajib diisi (${min > 1 ? `${min} sampai ` : "maksimal "}${max} karakter)` : `${label} maksimal ${max} karakter`);
  if (CONTROL.test(s)) fail(`${label} mengandung karakter yang tidak valid`);
  return s;
}

const int = (value: unknown, min: number, max: number, message: string) => (Number.isInteger(value) && (value as number) >= min && (value as number) <= max ? (value as number) : fail(message));

export function carInput(b: Record<string, unknown>): Omit<Car, "slug" | "available"> & { available?: boolean } {
  const image = text(b.image, "Foto", 300);
  const local = image.startsWith("/") && !image.startsWith("//") && !image.includes("..") && !image.includes("\\");
  if (!local && !/^https:\/\/[^\s"'<>]+$/.test(image)) fail('Foto harus berupa path seperti "/mobil.jpg" atau URL https');
  if (b.rental_type !== "Lepas Kunci" && b.rental_type !== "Dengan Sopir") fail("Jenis layanan harus Lepas Kunci atau Dengan Sopir");
  const features = Array.isArray(b.features) ? b.features.filter((f) => typeof f !== "string" || f.trim()) : [];
  if (features.length > 12) fail("Fasilitas maksimal 12 item");
  if (b.available !== undefined && typeof b.available !== "boolean") fail("Status ketersediaan tidak valid");
  return {
    name: text(b.name, "Nama mobil", 80),
    category: text(b.category, "Kategori", 40),
    price: int(b.price, 10_000, 100_000_000, "Harga per hari harus antara Rp10.000 dan Rp100.000.000"),
    seats: int(b.seats, 1, 60, "Jumlah kursi harus 1 sampai 60"),
    transmission: text(b.transmission, "Transmisi", 30),
    fuel: text(b.fuel, "Bahan bakar", 30),
    image,
    rentalType: b.rental_type as Car["rentalType"],
    badge: text(b.badge ?? "", "Lencana", 30, 0) || undefined,
    features: features.map((f) => text(f, "Setiap fasilitas", 60)),
    available: b.available as boolean | undefined,
  };
}

export function slugInput(value: unknown) {
  const s = typeof value === "string" ? value.trim().toLowerCase() : "";
  return s.length >= 2 && s.length <= 60 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) ? s : fail("Slug hanya huruf kecil, angka, dan tanda hubung (contoh: avanza-veloz)");
}

// Tipe foto dibaca dari isi file, bukan dari nama atau klaim browser. SVG sengaja ditolak.
export function sniffImage(b: Buffer): { ext: string; type: string } | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: ".jpg", type: "image/jpeg" };
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: ".png", type: "image/png" };
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return { ext: ".webp", type: "image/webp" };
  return null;
}

// ---------- Operasional ----------

type Input = Record<string, unknown>;
const MAX_MONEY = 10_000_000_000;

const oneOf = <T extends string>(value: unknown, list: readonly T[], label: string) => (list.includes(value as T) ? (value as T) : fail(`${label} tidak valid`));
const money = (value: unknown, label: string, min = 0) => int(value, min, MAX_MONEY, min ? `${label} harus lebih dari 0` : `${label} harus berupa angka rupiah`);
const long = (value: unknown, label: string, max: number) => text(typeof value === "string" ? value.replace(/\s+/g, " ") : "", label, max, 0);

export function dateInput(value: unknown, label: string) {
  const s = typeof value === "string" ? value : "";
  const d = /^20\d{2}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T00:00:00Z`) : null;
  return d && !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s) ? s : fail(`${label} tidak valid`);
}
function dateTime(value: unknown, label: string) {
  const [d, t = ""] = (typeof value === "string" ? value : "").split("T");
  return /^([01]\d|2[0-3]):[0-5]\d(:00)?$/.test(t) ? `${dateInput(d, label)}T${t.slice(0, 5)}` : fail(`${label} tidak valid`);
}
// Uang masuk atau keluar dicatat saat terjadi, jadi tanggalnya tidak boleh di masa depan.
function pastDate(value: unknown, label: string) {
  const d = dateInput(value, label);
  return d <= today() ? d : fail(`${label} tidak boleh di masa depan`);
}
function qty(value: unknown, label: string, min: number) {
  const n = typeof value === "number" ? value : NaN;
  return n >= min && n <= 1_000_000 && Math.abs(n * 100 - Math.round(n * 100)) < 1e-6 ? Math.round(n * 100) / 100 : fail(`${label} harus angka${min > 0 ? " lebih dari 0" : ""}, paling banyak dua desimal`);
}
export function idInput(value: unknown) {
  const n = typeof value === "string" ? (/^[1-9]\d{0,14}$/.test(value) ? Number(value) : 0) : value;
  return Number.isSafeInteger(n) && (n as number) > 0 ? (n as number) : fail("Nomor data tidak valid");
}

// "h1234ab" menjadi "H 1234 AB", supaya unit yang sama selalu tertulis sama.
function plate(value: unknown) {
  const s = (typeof value === "string" ? value : "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!s) return "";
  const m = /^([A-Z]{1,2})(\d{1,4})([A-Z]{0,3})$/.exec(s);
  return m ? m.slice(1).filter(Boolean).join(" ") : fail("Plat nomor tidak valid (contoh: H 1234 AB)");
}
function phone(value: unknown) {
  const s = (typeof value === "string" ? value : "").replace(/\D/g, "").replace(/^0/, "62");
  return !s || /^62\d{8,13}$/.test(s) ? s : fail("Nomor WhatsApp tidak valid (contoh: 081234567890)");
}
async function carOf(b: Input, cars: () => Promise<Car[]>) {
  const car = (await cars()).find((c) => c.slug === b.car_slug);
  // Mobil yang sudah dihapus dari katalog tetap boleh ada di catatan lama.
  if (!car && !(b.car_slug === null && b.car_name)) fail("Pilih mobil dari daftar");
  return { car_slug: car?.slug ?? null, car_name: car?.name ?? text(b.car_name, "Mobil", 80), plate: plate(b.plate) };
}

export async function bookingInput(b: Input, cars: () => Promise<Car[]>, creating: boolean) {
  const start_at = dateTime(b.start_at, "Waktu mulai"), end_at = dateTime(b.end_at, "Waktu selesai");
  if (end_at <= start_at) fail("Waktu selesai harus setelah waktu mulai");
  const total = money(b.total, "Total harga");
  const dp = creating ? money(b.dp ?? 0, "DP") : 0;
  if (dp > total) fail("DP tidak boleh melebihi total harga");
  const status = oneOf(b.status ?? "dipesan", Object.keys(BOOKING_STATUS) as (keyof typeof BOOKING_STATUS)[], "Status booking");
  if (dp && status === "batal") fail("Booking yang batal tidak bisa menerima DP");
  return {
    customer: text(b.customer, "Nama pelanggan", 80), phone: phone(b.phone), ...(await carOf(b, cars)), with_driver: b.with_driver === true, driver: b.with_driver === true ? text(b.driver ?? "", "Nama driver", 80, 0) : "",
    start_at, end_at, pickup: long(b.pickup, "Lokasi jemput", 200), route: text(long(b.route, "Rute", 300), "Rute atau tujuan", 300), total, status, notes: long(b.notes, "Catatan", 500),
    ...(dp ? { dp, dp_date: pastDate(b.dp_date, "Tanggal DP"), dp_method: oneOf(b.dp_method, METHODS, "Cara bayar") } : {}),
  };
}

export const paymentInput = (b: Input) => ({ kind: oneOf(b.kind ?? "masuk", ["masuk", "keluar"] as const, "Jenis pembayaran"), amount: money(b.amount, "Jumlah", 1), date: pastDate(b.date, "Tanggal"), method: oneOf(b.method, METHODS, "Cara bayar"), note: text(b.note ?? "", "Keterangan", 60, 0) });

export function transactionInput(b: Input) {
  const kind: Kind = oneOf(b.kind, ["masuk", "keluar"] as const, "Jenis catatan");
  return { kind, date: pastDate(b.date, "Tanggal"), category: oneOf<string>(b.category, kind === "masuk" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES, "Kategori"), description: long(b.description, "Keterangan", 200), amount: money(b.amount, "Jumlah", 1), method: oneOf(b.method, METHODS, "Cara bayar") };
}

export async function maintenanceInput(b: Input, cars: () => Promise<Car[]>) {
  const status = oneOf(b.status ?? "dijadwalkan", Object.keys(MAINTENANCE_STATUS) as (keyof typeof MAINTENANCE_STATUS)[], "Status perbaikan");
  const done = status === "selesai";
  const list = done && Array.isArray(b.parts) ? (b.parts as Input[]) : [];
  if (list.length > 30) fail("Sparepart maksimal 30 jenis per perbaikan");
  const parts = list.map((p) => ({ part_id: idInput(p?.part_id), qty: qty(p?.qty, "Jumlah sparepart", 0.01) }));
  if (new Set(parts.map((p) => p.part_id)).size < parts.length) fail("Sparepart yang sama ditulis dua kali. Gabungkan jumlahnya.");
  const done_on = done ? pastDate(b.done_on, "Tanggal selesai") : null;
  const next_date = done && b.next_date ? dateInput(b.next_date, "Jadwal berikutnya") : null;
  if (next_date && next_date <= done_on!) fail("Jadwal berikutnya harus setelah tanggal selesai");
  return {
    data: {
      ...(await carOf(b, cars)), title: text(b.title, "Jenis pekerjaan", 120), date: dateInput(b.date, "Tanggal jadwal"), done_on, next_date, workshop: text(b.workshop ?? "", "Bengkel", 80, 0),
      odometer: b.odometer == null ? null : int(b.odometer, 0, 5_000_000, "Kilometer tidak valid"), cost: done ? money(b.cost ?? 0, "Biaya") : 0, method: oneOf(b.method ?? "Tunai", METHODS, "Cara bayar"), status, notes: long(b.notes, "Catatan", 500),
    },
    parts,
  };
}

const PART_MONEY = 1_000_000_000;
export const partInput = (b: Input) => ({ code: text(b.code ?? "", "Kode", 40, 0), name: text(b.name, "Nama sparepart", 80), unit: text(b.unit, "Satuan", 15), location: text(b.location ?? "", "Lokasi simpan", 60, 0), min_stock: qty(b.min_stock ?? 0, "Stok minimum", 0), price: int(b.price ?? 0, 0, PART_MONEY, "Harga satuan tidak valid") });
export const openingStock = (b: Input) => ({ stock: qty(b.stock ?? 0, "Stok awal", 0), date: today() });

export function moveInput(b: Input) {
  const kind = oneOf(b.kind, ["masuk", "keluar"] as const, "Jenis perubahan stok");
  return { kind, date: pastDate(b.date, "Tanggal"), qty: qty(b.qty, "Jumlah", 0.01), unit_cost: kind === "masuk" ? int(b.unit_cost ?? 0, 0, PART_MONEY, "Harga satuan tidak valid") : 0, method: oneOf(b.method ?? "Tunai", METHODS, "Cara bayar"), note: long(b.note, "Keterangan", 200) };
}

export function opnameInput(b: Input) {
  const list = Array.isArray(b.items) ? (b.items as Input[]) : [];
  if (!list.length) fail("Isi hasil hitung minimal satu sparepart");
  if (list.length > 1000) fail("Maksimal 1.000 sparepart sekali simpan");
  const items = list.map((i) => ({ part_id: idInput(i?.part_id), counted: qty(i?.counted, "Hasil hitung", 0) }));
  if (new Set(items.map((i) => i.part_id)).size < items.length) fail("Sparepart yang sama ditulis dua kali");
  return { date: pastDate(b.date, "Tanggal opname"), items, note: long(b.note, "Keterangan", 200) };
}

// ?month=2027-01 atau ?year=2027. Kosong berarti tanpa rentang.
export function rangeOf(req: Request) {
  const q = new URL(req.url).searchParams, month = q.get("month"), year = q.get("year");
  if (month !== null) return /^20\d{2}-(0[1-9]|1[0-2])$/.test(month) ? monthRange(month) : fail("Bulan tidak valid");
  if (year !== null) return { from: `${yearInput(year)}-01-01`, to: `${Number(year) + 1}-01-01` };
}
export const yearInput = (value: unknown) => (typeof value === "string" && /^20\d{2}$/.test(value) ? Number(value) : fail("Tahun tidak valid"));

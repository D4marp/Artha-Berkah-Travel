// Bentuk data operasional (booking, buku kas, perbaikan, sparepart). Dipakai server dan dashboard.
export const METHODS = ["Tunai", "Transfer", "QRIS", "Lainnya"] as const;
export const INCOME_CATEGORIES = ["Sewa mobil", "Antar jemput", "Paket wisata", "Denda & overtime", "Lainnya"] as const;
export const EXPENSE_CATEGORIES = ["BBM", "Gaji & driver", "Tol & parkir", "Perbaikan & servis", "Pembelian sparepart", "Pajak & asuransi", "Cicilan kendaraan", "Kantor", "Pemasaran", "Refund pelanggan", "Lainnya"] as const;
export const BOOKING_STATUS = { dipesan: "Dipesan", berjalan: "Berjalan", selesai: "Selesai", batal: "Batal" } as const;
export const MAINTENANCE_STATUS = { dijadwalkan: "Dijadwalkan", dikerjakan: "Dikerjakan", selesai: "Selesai", batal: "Batal" } as const;

export type Method = (typeof METHODS)[number];
export type Kind = "masuk" | "keluar";

export type Booking = {
  id: number; customer: string; phone: string; car_slug: string | null; car_name: string; plate: string; with_driver: boolean; driver: string;
  start_at: string; end_at: string; pickup: string; route: string; total: number; status: keyof typeof BOOKING_STATUS; notes: string; paid: number; due: number; created_by: string;
};
export type Transaction = {
  id: number; kind: Kind; date: string; category: string; description: string; amount: number; method: Method;
  booking_id: number | null; maintenance_id: number | null; move_id: number | null; created_by: string;
};
export type Maintenance = {
  id: number; car_slug: string | null; car_name: string; plate: string; title: string; date: string; done_on: string | null; workshop: string; odometer: number | null;
  cost: number; method: Method; status: keyof typeof MAINTENANCE_STATUS; notes: string; created_by: string; parts: { part_id: number; qty: number; name: string; unit: string }[];
};
export type Part = { id: number; code: string; name: string; unit: string; location: string; min_stock: number; stock: number; price: number };
export type PartMove = {
  id: number; part_id: number; kind: "masuk" | "keluar" | "opname"; date: string; qty: number; system_qty: number; unit_cost: number; maintenance_id: number | null; note: string; created_by: string;
  part: { name: string; unit: string };
};
export type RecapRow = { month: number; kind: Kind; category: string; total: number };

// Tanggal hari ini di Semarang, apa pun zona waktu perangkatnya.
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
// Tanggal pertama bulan ini dan bulan berikutnya, dari "2027-01".
export function monthRange(month: string) {
  const [y, m] = month.split("-").map(Number);
  return { from: `${month}-01`, to: m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01` };
}

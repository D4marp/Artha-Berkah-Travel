// Tes booking, pembukuan, perbaikan, dan sparepart terhadap server yang sedang berjalan. Data uji selalu dihapus lagi.
//   npm run test:ops
const BASE = process.env.BASE ?? "http://localhost:3001";
const ADMIN = { username: process.env.ADMIN_USERNAME ?? "admin", password: process.env.ADMIN_PASSWORD ?? "Demo#Admin2026" };
let failed = 0;
const ok = (name, pass, info = "") => {
  if (!pass) failed++;
  console.log(`${pass ? "LULUS" : "GAGAL"}  ${name}${pass ? "" : `  ${JSON.stringify(info)}`}`);
};
let token;
const call = async (method, path, body, t = token) => {
  const res = await fetch(`${BASE}/api${path}`, { method, headers: { "Content-Type": "application/json", "X-Real-IP": "tes-operasional", ...(t ? { Authorization: `Bearer ${t}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, data: await res.json().catch(() => null) };
};
const expect = async (name, status, ...args) => {
  const r = await call(...args);
  ok(`${name} (${status})`, r.status === status, r);
  return r.data;
};
const many = (list) => Promise.all(list.map((args) => expect(...args)));

const id = Math.random().toString(36).slice(2, 7), num = 1000 + Math.floor(Math.random() * 8999);
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
const month = today.slice(0, 7), year = today.slice(0, 4), plate = `ZZ ${num} UJI`;
const trash = { bookings: [], finance: [], maintenance: [], parts: [], staff: null };

const paths = ["/bookings", "/finance", "/finance/recap", "/maintenance", "/parts", "/part-moves", "/bookings/1/payments"];
await Promise.all([...paths.map((p) => ["GET", p]), ["PUT", "/bookings/1"], ["PUT", "/finance/1"], ["PUT", "/maintenance/1"], ["PUT", "/parts/1"], ["POST", "/parts/1/moves"], ["DELETE", "/part-moves/1"]].map(([m, p]) => call(m, p, m === "GET" ? undefined : {}, null)));
for (const p of paths) await expect(`tanpa login ${p}`, 401, "GET", p, undefined, null);

token = (await call("POST", "/auth/login", ADMIN, null)).data?.token;
if (!token) { console.log("Tidak bisa login, tes dihentikan."); process.exit(1); }

try {
  // ---------- Booking dan DP ----------
  const b = { customer: `Uji ${id}`, phone: "0812-3456-7890", car_slug: "agya", plate: plate.toLowerCase().replaceAll(" ", ""), with_driver: true, driver: "Sopir Uji", start_at: "2090-01-05T08:00", end_at: "2090-01-07T08:00", pickup: "Bandara", route: "Semarang - Solo", total: 1_000_000, notes: "", dp: 300_000, dp_date: today, dp_method: "Transfer" };
  const made = await expect("booking dengan DP", 201, "POST", "/bookings", b);
  trash.bookings.push(made?.id);
  const find = async () => (await call("GET", "/bookings?month=2090-01")).data.data.find((x) => x.id === made.id);
  const row = await find();
  ok("plat, telepon, dan mobil dirapikan", row?.plate === plate && row.phone === "6281234567890" && row.car_name === "Toyota Agya", row);
  ok("jam tidak bergeser", row?.start_at.startsWith("2090-01-05T08:00"), row?.start_at);
  ok("DP terbaca", row?.paid === 300_000, row?.paid);
  ok("booking aktif muncul di daftar", (await call("GET", "/bookings")).data.data.some((x) => x.id === made.id));
  await many([
    ["bentrok plat dan jam", 409, "POST", "/bookings", { ...b, start_at: "2090-01-06T08:00", end_at: "2090-01-08T08:00" }],
    ["selesai sebelum mulai", 422, "POST", "/bookings", { ...b, end_at: "2090-01-04T08:00" }],
    ["mobil tidak dikenal", 422, "POST", "/bookings", { ...b, car_slug: "tidak-ada" }],
    ["plat aneh", 422, "POST", "/bookings", { ...b, plate: "12345" }],
    ["DP melebihi total", 422, "POST", "/bookings", { ...b, dp: 2_000_000 }],
    ["DP di masa depan", 422, "POST", "/bookings", { ...b, dp_date: "2099-01-01" }],
    ["tanggal mustahil", 422, "POST", "/bookings", { ...b, start_at: "2090-02-31T08:00" }],
    ["rute kosong", 422, "POST", "/bookings", { ...b, route: " " }],
    ["total pecahan", 422, "POST", "/bookings", { ...b, total: 1.5 }],
    ["bayar melebihi sisa", 409, "POST", `/bookings/${made.id}/payments`, { amount: 700_001, date: today, method: "Tunai" }],
    ["bulan ngawur", 422, "GET", "/bookings?month=2090-13"],
    ["nomor data ngawur", 422, "PUT", "/bookings/abc", b],
    ["ubah booking tidak ada", 404, "PUT", "/bookings/999999999", b],
  ]);
  ok("booking gagal tidak tersimpan", (await call("GET", "/bookings?month=2090-01")).data.data.filter((x) => x.customer === b.customer).length === 1);
  // Dua pembayaran serentak yang bila keduanya lolos akan melebihi total.
  const race = await Promise.all([1, 2].map(() => call("POST", `/bookings/${made.id}/payments`, { amount: 400_000, date: today, method: "QRIS" })));
  ok("dua pembayaran serentak, hanya satu diterima", race.map((r) => r.status).sort().join() === "201,409", race);
  await expect("pelunasan", 201, "POST", `/bookings/${made.id}/payments`, { amount: 300_000, date: today, method: "Tunai" });
  ok("lunas", (await find())?.paid === 1_000_000);
  const pays = (await call("GET", `/bookings/${made.id}/payments`)).data.data;
  ok("tiga pembayaran tercatat", pays.length === 3 && pays[0].description.startsWith("DP "), pays);
  await expect("total di bawah uang diterima ditolak", 409, "PUT", `/bookings/${made.id}`, { ...b, total: 500_000 });
  await expect("ubah booking", 200, "PUT", `/bookings/${made.id}`, { ...b, route: "Semarang - Yogyakarta", status: "berjalan" });
  ok("ubah booking tidak menggandakan DP", (await find())?.paid === 1_000_000);
  await expect("booking berbayar tidak bisa dihapus", 409, "DELETE", `/bookings/${made.id}`);
  const active = async () => (await call("GET", "/bookings")).data.data.find((x) => x.id === made.id);
  await expect("selesaikan booking lunas", 200, "PUT", `/bookings/${made.id}`, { ...b, status: "selesai" });
  ok("selesai dan lunas keluar dari daftar aktif", !(await active()));
  await expect("biaya tambahan setelah selesai", 200, "PUT", `/bookings/${made.id}`, { ...b, status: "selesai", total: 1_150_000 });
  ok("selesai tetapi belum lunas tetap di daftar aktif", (await active())?.due === 150_000, await active());
  await expect("batalkan booking", 200, "PUT", `/bookings/${made.id}`, { ...b, status: "batal" });
  ok("booking batal tidak punya tagihan", (await find())?.due === 0 && !(await active()));
  await expect("buka lagi booking", 200, "PUT", `/bookings/${made.id}`, { ...b, status: "berjalan" });

  // ---------- Buku kas ----------
  const ledger = async () => (await call("GET", `/finance?month=${month}`)).data.data;
  const mine = (await ledger()).filter((t) => t.booking_id === made.id);
  ok("pembayaran masuk ke pembukuan", mine.length === 3 && mine.every((t) => t.kind === "masuk" && t.category === "Sewa mobil"), mine);
  const tx = { kind: "keluar", date: today, category: "BBM", description: `Uji ${id}`, amount: 150_000, method: "Tunai" };
  const spent = await expect("catat pengeluaran", 201, "POST", "/finance", tx);
  trash.finance.push(spent?.id);
  const upd = await expect("ubah pengeluaran", 200, "PUT", `/finance/${spent.id}`, { ...tx, amount: 175_000 });
  ok("jumlah berubah", upd?.amount === 175_000);
  await many([
    ["kategori salah jenis", 422, "POST", "/finance", { ...tx, kind: "masuk" }],
    ["jumlah nol", 422, "POST", "/finance", { ...tx, amount: 0 }],
    ["jumlah minus", 422, "POST", "/finance", { ...tx, amount: -5 }],
    ["tanggal besok", 422, "POST", "/finance", { ...tx, date: "2099-01-01" }],
    ["ubah catatan otomatis ditolak", 409, "PUT", `/finance/${mine[0].id}`, tx],
    ["pembukuan tanpa periode", 422, "GET", "/finance"],
    ["hapus catatan tidak ada", 404, "DELETE", "/finance/999999999"],
  ]);
  const recap = (await call("GET", `/finance/recap?year=${year}`)).data.data;
  const sum = (rows, kind) => rows.filter((r) => r.kind === kind).reduce((n, r) => n + (r.total ?? r.amount), 0);
  const all = await ledger(), now = recap.filter((r) => r.month === Number(month.slice(5)));
  ok("rekap sama dengan jumlah rincian", sum(now, "masuk") === sum(all, "masuk") && sum(now, "keluar") === sum(all, "keluar"), { now });

  // ---------- Sparepart ----------
  const p = { code: `UJI-${id}`, name: `Oli Uji ${id}`, unit: "liter", location: "Rak A", min_stock: 2, price: 0, stock: 3.5 };
  const part = await expect("tambah sparepart dengan stok awal", 201, "POST", "/parts", p);
  trash.parts.push(part?.id);
  const stock = async () => (await call("GET", "/parts")).data.data.find((x) => x.id === part.id)?.stock;
  ok("stok awal", (await stock()) === 3.5);
  const move = (b) => ["POST", `/parts/${part.id}/moves`, { date: today, note: "", ...b }];
  const buy = await expect("beli sparepart", 201, ...move({ kind: "masuk", qty: 2, unit_cost: 50_000, method: "Tunai" }));
  ok("pembelian menjadi pengeluaran", (await ledger()).some((t) => t.move_id === buy.id && t.amount === 100_000 && t.category === "Pembelian sparepart"));
  await many([
    ["nama sparepart ganda", 409, "POST", "/parts", { ...p, code: "", stock: 0 }],
    ["pakai melebihi stok", 409, ...move({ kind: "keluar", qty: 100 })],
    ["jumlah nol", 422, ...move({ kind: "keluar", qty: 0 })],
    ["pembelian di luar batas wajar", 422, ...move({ kind: "masuk", qty: 1_000_000, unit_cost: 1_000_000_000, method: "Tunai" })],
    ["tiga desimal", 422, ...move({ kind: "keluar", qty: 0.125 })],
    ["sparepart berriwayat tidak bisa dihapus", 409, "DELETE", `/parts/${part.id}`],
    ["ubah sparepart", 200, "PUT", `/parts/${part.id}`, { ...p, min_stock: 4 }],
  ]);
  const out = await Promise.all([1, 2, 3].map(() => call(...move({ kind: "keluar", qty: 2 }))));
  ok("tiga pemakaian serentak, stok tidak minus", out.filter((r) => r.status === 201).length === 2 && (await stock()) === 1.5, out);
  await expect("stok opname", 201, "POST", "/part-moves", { date: today, note: "Uji", items: [{ part_id: part.id, counted: 6 }] });
  const moves = async () => (await call("GET", `/part-moves?month=${month}`)).data.data.filter((m) => m.part_id === part.id);
  const count = (await moves()).find((m) => m.kind === "opname" && m.note === "Uji");
  ok("selisih opname tercatat", count?.qty === 4.5 && count.system_qty === 1.5 && (await stock()) === 6, count);
  await expect("opname ganda ditolak", 422, "POST", "/part-moves", { date: today, items: [{ part_id: part.id, counted: 1 }, { part_id: part.id, counted: 2 }] });

  // ---------- Perbaikan ----------
  const m = { car_slug: "agya", plate, title: `Ganti oli ${id}`, date: today, workshop: "Bengkel Uji", odometer: 45_000, cost: 75_000, method: "Tunai", notes: "" };
  const job = await expect("jadwalkan perbaikan", 201, "POST", "/maintenance", m);
  trash.maintenance.push(job?.id);
  ok("jadwal belum memotong stok", (await stock()) === 6);
  const done = { ...m, status: "selesai", done_on: today, next_date: "2090-06-01", parts: [{ part_id: part.id, qty: 4 }] };
  await expect("stok kurang saat selesai", 409, "PUT", `/maintenance/${job.id}`, { ...done, parts: [{ part_id: part.id, qty: 99 }] });
  await expect("selesaikan perbaikan", 200, "PUT", `/maintenance/${job.id}`, done);
  ok("sparepart terpotong", (await stock()) === 2);
  const cost = (await ledger()).filter((t) => t.maintenance_id === job.id);
  ok("biaya servis menjadi pengeluaran", cost.length === 1 && cost[0].amount === 75_000 && cost[0].category === "Perbaikan & servis", cost);
  await expect("simpan ulang perbaikan selesai", 200, "PUT", `/maintenance/${job.id}`, done);
  const again = (await ledger()).filter((t) => t.maintenance_id === job.id);
  ok("simpan ulang tidak menggandakan", (await stock()) === 2 && again.length === 1, again);
  const open = (await call("GET", "/maintenance")).data.data.filter((x) => x.title === m.title);
  trash.maintenance.push(...open.map((x) => x.id));
  ok("jadwal berikutnya dibuat sekali", open.length === 1 && open[0].date === "2090-06-01", open);
  // Dijadwalkan tahun lalu, selesai tahun ini: riwayatnya ikut tahun biayanya tercatat.
  await expect("jadwal tahun lalu", 200, "PUT", `/maintenance/${job.id}`, { ...done, date: `${year - 1}-12-30` });
  const history = async (y) => (await call("GET", `/maintenance?year=${y}`)).data.data.find((x) => x.id === job.id);
  ok("riwayat servis menurut tahun selesai", !!(await history(year)) && !(await history(year - 1)));
  const past = await history(year);
  ok("sparepart terpakai terbaca", past?.parts.length === 1 && past.parts[0].qty === 4 && past.parts[0].name === p.name, past);
  await many([
    ["biaya servis tidak bisa dihapus dari pembukuan", 409, "DELETE", `/finance/${(await ledger()).find((t) => t.maintenance_id === job.id)?.id}`],
    ["pemakaian servis tidak bisa dibatalkan dari sparepart", 409, "DELETE", `/part-moves/${(await moves()).find((x) => x.maintenance_id === job.id)?.id}`],
    ["pekerjaan kosong", 422, "POST", "/maintenance", { ...m, title: "" }],
    ["jadwal berikutnya mundur", 422, "PUT", `/maintenance/${job.id}`, { ...done, next_date: "2020-01-01" }],
  ]);

  // ---------- Hak akses staf ----------
  const inv = (await call("POST", "/invites", { role: "staff" })).data;
  const user = `uji-${id}`, password = `Kopi-Tubruk-${id}`;
  await expect("daftar akun staf", 201, "POST", "/auth/register", { username: user, name: "Staf Uji", password, invite_code: inv?.code }, null);
  trash.staff = user;
  const staff = (await call("POST", "/auth/login", { username: user, password }, null)).data?.token;
  await many([
    ["staf lihat booking", 200, "GET", "/bookings", undefined, staff],
    ["staf lihat sparepart", 200, "GET", "/parts", undefined, staff],
    ["staf tidak bisa lihat pembukuan", 403, "GET", `/finance?month=${month}`, undefined, staff],
    ["staf tidak bisa lihat rekap", 403, "GET", `/finance/recap?year=${year}`, undefined, staff],
    ["staf tidak bisa catat pengeluaran", 403, "POST", "/finance", tx, staff],
    ["staf tidak bisa hapus booking", 403, "DELETE", `/bookings/${made.id}`, undefined, staff],
    ["staf tidak bisa refund", 403, "POST", `/bookings/${made.id}/payments`, { kind: "keluar", amount: 1, date: today, method: "Tunai" }, staff],
    ["staf tidak bisa hapus perbaikan", 403, "DELETE", `/maintenance/${job.id}`, undefined, staff],
    ["staf tidak bisa hapus sparepart", 403, "DELETE", `/parts/${part.id}`, undefined, staff],
  ]);
  await expect("admin catat refund", 201, "POST", `/bookings/${made.id}/payments`, { kind: "keluar", amount: 200_000, date: today, method: "Tunai" });
  ok("refund mengurangi uang diterima", (await find())?.paid === 800_000);
} catch (err) {
  ok("tes berhenti di tengah", false, String(err));
} finally {
  // Pembersihan mengikuti urutan ketergantungan data.
  if (trash.staff) await call("DELETE", `/users/${trash.staff}`);
  for (const i of trash.maintenance.filter(Boolean)) await expect("bersihkan perbaikan", 204, "DELETE", `/maintenance/${i}`);
  for (const i of trash.finance.filter(Boolean)) await expect("hapus pengeluaran", 204, "DELETE", `/finance/${i}`);
  for (const i of trash.bookings.filter(Boolean)) {
    const pays = (await call("GET", `/bookings/${i}/payments`)).data?.data ?? [];
    for (const t of pays.sort((a, b) => (a.kind === "keluar" ? -1 : 1) - (b.kind === "keluar" ? -1 : 1))) await call("DELETE", `/finance/${t.id}`);
    await expect("hapus booking tanpa pembayaran", 204, "DELETE", `/bookings/${i}`);
  }
  for (const i of trash.parts.filter(Boolean)) {
    const list = ((await call("GET", `/part-moves?month=${month}`)).data?.data ?? []).filter((m) => m.part_id === i);
    // Dari yang terbaru, supaya stok kembali seperti urutan kejadiannya.
    for (const m of list.sort((a, b) => b.id - a.id)) await call("DELETE", `/part-moves/${m.id}`);
    await expect("hapus sparepart tanpa riwayat", 204, "DELETE", `/parts/${i}`);
  }
}
console.log(failed ? `\n${failed} TES GAGAL` : "\nSEMUA LULUS");
process.exit(failed ? 1 : 0);

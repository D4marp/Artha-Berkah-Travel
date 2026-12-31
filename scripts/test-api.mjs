// Tes API menyeluruh terhadap server yang sedang berjalan. Data uji dibuat lalu dihapus lagi.
//   npm run test:api
//   BASE=https://contoh.vercel.app ADMIN_USERNAME=admin ADMIN_PASSWORD=... npm run test:api
const BASE = process.env.BASE ?? "http://localhost:3001";
const ADMIN = { username: process.env.ADMIN_USERNAME ?? "admin", password: process.env.ADMIN_PASSWORD ?? "Demo#Admin2026" };
let failed = 0;
const ok = (name, pass, info = "") => {
  if (!pass) failed++;
  console.log(`${pass ? "LULUS" : "GAGAL"}  ${name}${pass ? "" : `  ${JSON.stringify(info)}`}`);
};
const call = async (method, path, { token, body, raw } = {}) => {
  const res = await fetch(`${BASE}/api${path}`, { method, headers: { "X-Real-IP": "tes-api", ...(raw ? {} : { "Content-Type": "application/json" }), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: raw ?? (body === undefined ? undefined : JSON.stringify(body)) });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch {}
  return { status: res.status, data, headers: res.headers };
};
const expect = async (name, status, ...args) => {
  const r = await call(...args);
  ok(`${name} (${status})`, r.status === status, { status: r.status, data: r.data });
  return r;
};

const id = Math.random().toString(36).slice(2, 8);
const slug = `uji-${id}`, user = `uji-${id}`, pass = `Kopi-Tubruk-${id}`;
const car = { slug, name: "Mobil Uji", category: "City Car", price: 123000, seats: 5, transmission: "Manual", fuel: "Bensin", image: "/fleet-suv.jpg", rental_type: "Lepas Kunci", features: ["AC", " "], badge: "", available: true };

// Server dev mengompilasi rute saat pertama dipanggil; bangunkan semuanya bersamaan supaya tes tidak menunggu satu per satu.
await Promise.all([["PUT", "/cars/x"], ["PATCH", "/cars/x/availability"], ["DELETE", "/users/x"], ["DELETE", "/invites/x"], ["POST", "/uploads"], ["GET", "/uploads/x"], ["GET", "/users"], ["GET", "/invites"], ["GET", "/auth/me"], ["GET", "/auth/login"], ["GET", "/auth/register"], ["GET", "/bookings"]].map(([m, p]) => call(m, p)).concat(fetch(`${BASE}/armada/x`)));

await expect("health", 200, "GET", "/health");
const list = await expect("daftar mobil publik", 200, "GET", "/cars");
ok("bentuk data mobil", Array.isArray(list.data?.data) && list.data.total === list.data.data.length);
for (const [m, p] of [["POST", "/cars"], ["PUT", `/cars/${slug}`], ["DELETE", `/cars/${slug}`], ["PATCH", `/cars/${slug}/availability`], ["POST", "/uploads"], ["GET", "/users"], ["GET", "/invites"], ["POST", "/invites"], ["DELETE", "/users/x"], ["GET", "/auth/me"]]) await expect(`tanpa login: ${m} ${p.replace(slug, "x")}`, 401, m, p, { body: m === "GET" ? undefined : {} });

const login = await expect("login admin", 200, "POST", "/auth/login", { body: ADMIN });
const token = login.data?.token;
if (!token) { console.log("Tidak bisa login, tes dihentikan."); process.exit(1); }
ok("respons login tanpa hash", !/hash|salt/.test(JSON.stringify(login.data)));
await expect("login password salah", 401, "POST", "/auth/login", { body: { ...ADMIN, password: "salah" } });
await expect("login username tidak ada", 401, "POST", "/auth/login", { body: { username: "tidak-ada", password: "salah" } });
await expect("login JSON rusak", 400, "POST", "/auth/login", { raw: "{" });
await expect("me", 200, "GET", "/auth/me", { token });
const [payload, sig] = token.split(".");
const forged = Buffer.from(JSON.stringify({ u: ADMIN.username, exp: Date.now() + 9e9 })).toString("base64url");
await expect("token dipalsukan", 401, "GET", "/auth/me", { token: `${forged}.${sig}` });
await expect("tanda tangan rusak", 401, "GET", "/auth/me", { token: `${payload}.x` });

const made = await expect("tambah mobil", 201, "POST", "/cars", { token, body: car });
ok("fasilitas kosong dibuang", JSON.stringify(made.data?.features) === '["AC"]', made.data);
await expect("slug ganda", 409, "POST", "/cars", { token, body: car });
for (const [n, patch] of [["harga terlalu kecil", { price: 5 }], ["harga pecahan", { price: 20000.5 }], ["harga teks", { price: "50000" }], ["kursi 0", { seats: 0 }], ["nama kosong", { name: " " }], ["slug aneh", { slug: "A B" }], ["foto javascript:", { image: "javascript:alert(1)" }], ["foto //host", { image: "//jahat.test/x.jpg" }], ["layanan salah", { rental_type: "Gratis" }], ["13 fasilitas", { features: Array(13).fill("x") }]]) await expect(`ditolak: ${n}`, 422, "POST", "/cars", { token, body: { ...car, slug: `${slug}-b`, ...patch } });
const upd = await expect("ubah mobil", 200, "PUT", `/cars/${slug}`, { token, body: { ...car, price: 150000 } });
ok("harga berubah", upd.data?.price === 150000);
await expect("ubah slug ditolak", 422, "PUT", `/cars/${slug}`, { token, body: { ...car, slug: "lain" } });
await expect("ubah mobil tidak ada", 404, "PUT", "/cars/tidak-ada-x", { token, body: { ...car, slug: "tidak-ada-x" } });

const photo = (bytes, name = "a.jpg") => { const f = new FormData(); f.append("file", new Blob([bytes]), name); return f; };
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
const up = await expect("unggah foto PNG", 201, "POST", "/uploads", { token, raw: photo(png) });
if (up.data?.path) { const r = await fetch(new URL(up.data.path, BASE)); ok("foto bisa dibuka", r.status === 200 && r.headers.get("content-type") === "image/png", r.status); }
await expect("SVG menyamar sebagai JPG", 415, "POST", "/uploads", { token, raw: photo("<svg onload=alert(1)>") });
await expect("foto lebih dari 4 MB", 413, "POST", "/uploads", { token, raw: photo(Buffer.concat([png, Buffer.alloc(4 * 1024 * 1024)])) });

const inv = await expect("buat undangan staf", 201, "POST", "/invites", { token, body: { role: "staff" } });
await expect("peran undangan salah", 422, "POST", "/invites", { token, body: { role: "raja" } });
const invites = await call("GET", "/invites", { token });
ok("kode undangan tidak bocor di daftar", !JSON.stringify(invites.data).includes("code"), invites.data);
const reg = { username: user, name: "Staf Uji", password: pass, invite_code: inv.data?.code };
await expect("daftar tanpa undangan", 422, "POST", "/auth/register", { body: { ...reg, invite_code: "" } });
await expect("daftar password lemah", 422, "POST", "/auth/register", { body: { ...reg, password: "password12345" } });
await expect("daftar pakai nama akun utama", 409, "POST", "/auth/register", { body: { ...reg, username: ADMIN.username } });
await expect("daftar akun staf", 201, "POST", "/auth/register", { body: reg });
await expect("undangan dipakai dua kali", 422, "POST", "/auth/register", { body: { ...reg, username: `${user}-2` } });
const staff = (await expect("login staf", 200, "POST", "/auth/login", { body: { username: user, password: pass } })).data?.token;
await expect("staf tidak boleh tambah mobil", 403, "POST", "/cars", { token: staff, body: car });
await expect("staf tidak boleh lihat pengguna", 403, "GET", "/users", { token: staff });
const off = await expect("staf nonaktifkan unit", 200, "PATCH", `/cars/${slug}/availability`, { token: staff, body: { available: false } });
ok("status berubah", off.data?.available === false);
await expect("status bukan boolean", 400, "PATCH", `/cars/${slug}/availability`, { token: staff, body: { available: "ya" } });
const users = await expect("daftar pengguna", 200, "GET", "/users", { token });
ok("daftar pengguna tanpa hash", !/hash|salt/.test(JSON.stringify(users.data)));
await expect("akun utama tidak bisa dihapus", 403, "DELETE", `/users/${ADMIN.username}`, { token });
await expect("hapus staf", 204, "DELETE", `/users/${user}`, { token });
await expect("sesi staf gugur setelah dihapus", 401, "GET", "/auth/me", { token: staff });
const inv2 = await call("POST", "/invites", { token, body: { role: "admin" } });
await expect("cabut undangan", 204, "DELETE", `/invites/${inv2.data?.id}`, { token });
await expect("cabut undangan dua kali", 404, "DELETE", `/invites/${inv2.data?.id}`, { token });

const page = await fetch(`${BASE}/armada/${slug}`);
ok("mobil baru punya halaman", page.status === 200, page.status);
await expect("hapus mobil", 204, "DELETE", `/cars/${slug}`, { token });
await expect("hapus mobil dua kali", 404, "DELETE", `/cars/${slug}`, { token });
await expect("booking tertutup untuk umum", 401, "GET", "/bookings");

if (!process.env.SKIP_RATE_LIMIT) {
  const codes = await Promise.all(Array.from({ length: 12 }, () => call("POST", "/auth/login", { body: { username: "tidak-ada", password: "x" } }).then((r) => r.status)));
  ok("percobaan login berulang diblokir (429)", codes.includes(429), codes);
}
console.log(failed ? `\n${failed} TES GAGAL` : "\nSEMUA LULUS");
process.exit(failed ? 1 : 0);

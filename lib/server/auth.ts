import "server-only";
import { createHash, createHmac, pbkdf2, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { getStore, type Staff, type Store } from "./store";

const derive = promisify(pbkdf2);
const dev = process.env.NODE_ENV === "development";

export type Account = Staff & { root?: boolean };
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// PBKDF2-HMAC-SHA256, 600.000 putaran (rekomendasi OWASP).
export async function hashPassword(password: string, salt: string) {
  return (await derive(password, salt, 600_000, 32, "sha256")).toString("hex");
}
export const newSalt = () => randomBytes(16).toString("hex");

const COMMON = ["ganti", "contoh", "example", "artha", "berkah", "travel", "rentcar", "admin", "password", "12345", "qwerty", "semarang"];
export function weakPassword(p: string, username: string) {
  const lower = p.toLowerCase();
  return p.length < 12 || lower === username.toLowerCase() || COMMON.some((w) => lower.includes(w));
}
export function weakSecret(s: string) {
  const lower = s.toLowerCase();
  return s.length < 32 || ["ganti", "change-me", "changeme", "contoh", "example", "secret", "password"].some((w) => lower.includes(w));
}

// Rahasia sesi dan akun utama. Produksi menolak nilai kosong atau lemah; akun demo hanya ada di `next dev`.
type Config = { secret: string; roots: Promise<Account[]> };
const memo = globalThis as unknown as { __auth?: Config };

function config(): Config {
  if (memo.__auth) return memo.__auth;
  const root = async (username: string, name: string, role: Staff["role"], password: string): Promise<Account> => {
    const salt = newSalt();
    return { username, name, role, salt, hash: await hashPassword(password, salt), created_at: new Date().toISOString(), root: true };
  };
  const { AUTH_SECRET = "", ADMIN_USERNAME = "admin", ADMIN_NAME = "Administrator", ADMIN_PASSWORD = "" } = process.env;
  if (dev && !ADMIN_PASSWORD) {
    return (memo.__auth = { secret: AUTH_SECRET || newSalt() + newSalt(), roots: Promise.all([root("admin", "Admin Demo", "admin", "Demo#Admin2026"), root("staff", "Staf Demo", "staff", "Demo#Staf2026")]) });
  }
  const username = ADMIN_USERNAME.toLowerCase();
  if (weakSecret(AUTH_SECRET) || weakPassword(ADMIN_PASSWORD, username)) {
    console.error("AUTH_SECRET (acak, min. 32 karakter) dan ADMIN_PASSWORD (min. 12 karakter, bukan kata umum atau nama usaha) wajib diisi dengan benar.");
    throw new ApiError(503, "Dashboard belum dikonfigurasi. Periksa pengaturan server.");
  }
  return (memo.__auth = { secret: AUTH_SECRET, roots: Promise.all([root(username, ADMIN_NAME, "admin", ADMIN_PASSWORD)]) });
}

export function requireStore(): Store {
  const store = getStore();
  if (!store) throw new ApiError(503, "Database belum dihubungkan. Isi SUPABASE_URL dan SUPABASE_SECRET_KEY.");
  return store;
}

export const rootAccounts = () => config().roots;

export async function findAccount(username: string): Promise<Account | null> {
  return (await rootAccounts()).find((a) => a.username === username) ?? (await requireStore().findStaff(username));
}

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
// Sidik password ikut ditandatangani, jadi sesi lama gugur saat password berubah atau akun dibuat ulang.
const sign = (payload: string, account: Account) => createHmac("sha256", config().secret).update(`${payload}.${account.root ? (process.env.ADMIN_PASSWORD ?? "") : account.hash}`).digest("base64url");

export function issueToken(account: Account, hours = 12) {
  const payload = Buffer.from(JSON.stringify({ u: account.username, exp: Date.now() + hours * 3600_000 })).toString("base64url");
  return `${payload}.${sign(payload, account)}`;
}

export async function accountFrom(req: Request): Promise<Account | null> {
  const [payload, sig] = (req.headers.get("authorization") ?? "").replace(/^Bearer /, "").split(".");
  if (!payload || !sig) return null;
  let claims: { u?: unknown; exp?: unknown };
  try {
    claims = JSON.parse(Buffer.from(payload, "base64url").toString());
  } catch {
    return null;
  }
  if (typeof claims?.u !== "string" || typeof claims.exp !== "number" || Date.now() > claims.exp) return null;
  const account = await findAccount(claims.u);
  return account && same(sig, sign(payload, account)) ? account : null;
}

export async function checkPassword(account: Account | null, password: string) {
  // Hash tetap dihitung untuk username yang tidak ada, agar waktu respons tidak membocorkannya.
  const candidate = await hashPassword(password, account?.salt ?? "tidak-ada");
  return !!account && same(candidate, account.hash);
}

// Kode undangan: 16 karakter (80 bit), tanpa 0/O/1/I. Hanya hash-nya yang disimpan.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const newInviteCode = () => [...randomBytes(16)].map((x) => ALPHABET[x & 31]).join("").replace(/(.{4})(?=.)/g, "$1-");
export function hashInvite(code: string) {
  const clean = code.toUpperCase().replace(/[-\s]/g, "");
  return /^[A-HJ-NP-Z2-9]{16}$/.test(clean) ? createHash("sha256").update(clean).digest("hex") : null;
}

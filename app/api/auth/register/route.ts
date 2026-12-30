import { ApiError, hashInvite, hashPassword, newSalt, rootAccounts, weakPassword } from "@/lib/server/auth";
import { audit, body, clientIp, json, open } from "@/lib/server/http";
import { text } from "@/lib/server/validate";

const INVALID = "Kode undangan tidak valid, sudah dipakai, atau kedaluwarsa";

// Akun hanya bisa dibuat dengan kode undangan dari administrator.
export const POST = open(async ({ req, store }) => {
  if ((await store.rateHit(`daftar:${clientIp(req)}`, 900)) > 10) throw new ApiError(429, "Terlalu banyak percobaan. Coba lagi nanti.");
  const b = await body(req);
  const codeHash = hashInvite(typeof b.invite_code === "string" ? b.invite_code : "");
  // Undangan diperiksa lebih dulu agar orang luar tidak bisa menebak username yang ada.
  if (!codeHash || !(await store.listInvites()).some((i) => i.code_hash === codeHash)) throw new ApiError(422, INVALID);

  const username = typeof b.username === "string" ? b.username.trim().toLowerCase() : "";
  const password = typeof b.password === "string" ? b.password : "";
  if (!/^[a-z0-9][a-z0-9._@-]{2,39}$/.test(username)) throw new ApiError(422, "Username 3 sampai 40 karakter: huruf kecil, angka, titik, garis bawah, strip, atau @");
  const name = text(b.name, "Nama lengkap", 60, 2);
  if (password.length > 128 || weakPassword(password, username)) throw new ApiError(422, "Password terlalu lemah: minimal 12 karakter, tanpa nama usaha, kata umum, atau urutan angka");
  if ((await rootAccounts()).some((a) => a.username === username)) throw new ApiError(409, "Username sudah dipakai");

  const salt = newSalt();
  const role = await store.register(codeHash, { username, name, salt, hash: await hashPassword(password, salt) });
  if (role === "invalid") throw new ApiError(422, INVALID);
  if (role === "taken") throw new ApiError(409, "Username sudah dipakai");
  audit(username, "user.register", role);
  return json({ username, name, role }, 201);
});

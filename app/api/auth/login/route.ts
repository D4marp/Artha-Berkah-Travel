import { ApiError, checkPassword, findAccount, issueToken } from "@/lib/server/auth";
import { body, clientIp, json, open } from "@/lib/server/http";

export const POST = open(async ({ req, store }) => {
  const b = await body(req);
  // Setiap percobaan dihitung: maksimal 10 per 5 menit untuk tiap alamat.
  if ((await store.rateHit(`login:${clientIp(req)}`, 300)) > 10) throw new ApiError(429, "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.");
  const username = typeof b.username === "string" ? b.username.trim().toLowerCase() : "";
  const password = typeof b.password === "string" ? b.password : "";
  const account = password.length <= 256 && username.length <= 40 ? await findAccount(username) : null;
  if (!(await checkPassword(account, password.slice(0, 256))) || !account) throw new ApiError(401, "Username atau password salah");
  return json({ token: issueToken(account), user: { username: account.username, name: account.name, role: account.role } });
});

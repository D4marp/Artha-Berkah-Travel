import { ApiError, rootAccounts } from "@/lib/server/auth";
import { audit, guarded, noContent } from "@/lib/server/http";

export const DELETE = guarded<{ username: string }>("admin", async ({ params, store, me }) => {
  const username = decodeURIComponent(params.username).toLowerCase();
  if ((await rootAccounts()).some((a) => a.username === username)) throw new ApiError(403, "Akun utama tidak bisa dihapus dari dashboard");
  if (username === me.username) throw new ApiError(403, "Anda tidak bisa menghapus akun sendiri");
  if (!(await store.deleteStaff(username))) throw new ApiError(404, "Pengguna tidak ditemukan");
  audit(me.username, "user.delete", username);
  return noContent();
});

import { ApiError } from "@/lib/server/auth";
import { audit, body, guarded, json, noContent } from "@/lib/server/http";
import { ops } from "@/lib/server/ops";
import { idInput, transactionInput } from "@/lib/server/validate";

type P = { id: string };
const missing = () => new ApiError(404, "Catatan tidak ditemukan");
const linked = () => new ApiError(409, "Catatan ini dibuat otomatis. Ubah dari halaman Booking, Perbaikan, atau Sparepart.");

export const PUT = guarded<P>("admin", async ({ req, params, store, me }) => {
  const id = idInput(params.id), db = ops(store);
  const row = await db.updateTransaction(id, transactionInput(await body(req)));
  if (!row) throw (await db.getTransaction(id)) ? linked() : missing();
  audit(me.username, "finance.update", params.id);
  return json(row);
});

export const DELETE = guarded<P>("admin", async ({ params, store, me }) => {
  const id = idInput(params.id), db = ops(store);
  if (!(await db.deleteTransaction(id))) {
    const row = await db.getTransaction(id);
    if (!row) throw missing();
    if (!row.booking_id) throw linked();
    await db.unpayBooking(id);
  }
  audit(me.username, "finance.delete", params.id);
  return noContent();
});

import { ApiError } from "@/lib/server/auth";
import { audit, body, guarded, json, noContent } from "@/lib/server/http";
import { ops } from "@/lib/server/ops";
import { bookingInput, idInput } from "@/lib/server/validate";

type P = { id: string };

export const PUT = guarded<P>("any", async ({ req, params, store, me }) => {
  const id = await ops(store).saveBooking(idInput(params.id), await bookingInput(await body(req), store.listCars, false), me.username);
  audit(me.username, "booking.update", String(id));
  return json({ id });
});

export const DELETE = guarded<P>("admin", async ({ params, store, me }) => {
  if (!(await ops(store).deleteBooking(idInput(params.id)))) throw new ApiError(404, "Booking tidak ditemukan");
  audit(me.username, "booking.delete", params.id);
  return noContent();
});

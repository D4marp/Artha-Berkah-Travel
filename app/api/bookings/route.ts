import { audit, body, guarded, json } from "@/lib/server/http";
import { ops } from "@/lib/server/ops";
import { bookingInput, rangeOf } from "@/lib/server/validate";

// ?month=2027-01 untuk booking di bulan itu; tanpa parameter berarti yang belum selesai.
export const GET = guarded("any", async ({ req, store }) => json({ data: await ops(store).listBookings(rangeOf(req)) }));

export const POST = guarded("any", async ({ req, store, me }) => {
  const id = await ops(store).saveBooking(null, await bookingInput(await body(req), store.listCars, true), me.username);
  audit(me.username, "booking.create", String(id));
  return json({ id }, 201);
});

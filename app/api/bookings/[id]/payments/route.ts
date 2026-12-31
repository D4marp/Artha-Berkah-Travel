import { audit, body, guarded, json } from "@/lib/server/http";
import { ops } from "@/lib/server/ops";
import { ApiError } from "@/lib/server/auth";
import { idInput, paymentInput } from "@/lib/server/validate";

type P = { id: string };

export const GET = guarded<P>("any", async ({ params, store }) => json({ data: await ops(store).bookingPayments(idInput(params.id)) }));

export const POST = guarded<P>("any", async ({ req, params, store, me }) => {
  const input = paymentInput(await body(req));
  if (input.kind === "keluar" && me.role !== "admin") throw new ApiError(403, "Pengembalian uang hanya bisa dicatat administrator");
  const id = await ops(store).payBooking(idInput(params.id), input, me.username);
  audit(me.username, `booking.${input.kind === "masuk" ? "pay" : "refund"}`, `${params.id}:${id}`);
  return json({ id }, 201);
});

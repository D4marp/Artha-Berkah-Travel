import { ApiError } from "@/lib/server/auth";
import { audit, body, guarded, json } from "@/lib/server/http";
import { ops } from "@/lib/server/ops";
import { rangeOf, transactionInput } from "@/lib/server/validate";

export const GET = guarded("admin", async ({ req, store }) => {
  const range = rangeOf(req);
  if (!range) throw new ApiError(422, "Pilih bulan atau tahun");
  return json({ data: await ops(store).listTransactions(range) });
});

export const POST = guarded("admin", async ({ req, store, me }) => {
  const row = await ops(store).createTransaction({ ...transactionInput(await body(req)), created_by: me.username });
  audit(me.username, "finance.create", String(row.id));
  return json(row, 201);
});

import { ApiError } from "@/lib/server/auth";
import { audit, body, guarded, json } from "@/lib/server/http";
import { ops } from "@/lib/server/ops";
import { opnameInput, rangeOf } from "@/lib/server/validate";

export const GET = guarded("any", async ({ req, store }) => {
  const range = rangeOf(req);
  if (!range) throw new ApiError(422, "Pilih bulan atau tahun");
  return json({ data: await ops(store).listMoves(range) });
});

// Stok opname: hasil hitung fisik beberapa sparepart sekaligus.
export const POST = guarded("any", async ({ req, store, me }) => {
  const { date, items, note } = opnameInput(await body(req));
  const saved = await ops(store).opname(date, items, note, me.username);
  audit(me.username, "part.opname", `${date}:${saved}`);
  return json({ saved }, 201);
});

import { audit, body, guarded, json } from "@/lib/server/http";
import { ops } from "@/lib/server/ops";
import { openingStock, partInput } from "@/lib/server/validate";

export const GET = guarded("any", async ({ store }) => json({ data: await ops(store).listParts() }));

export const POST = guarded("any", async ({ req, store, me }) => {
  const b = await body(req);
  const id = await ops(store).createPart({ ...partInput(b), ...openingStock(b) }, me.username);
  audit(me.username, "part.create", String(id));
  return json({ id }, 201);
});

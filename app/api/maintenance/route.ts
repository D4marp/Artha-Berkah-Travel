import { audit, body, guarded, json } from "@/lib/server/http";
import { ops } from "@/lib/server/ops";
import { maintenanceInput, rangeOf } from "@/lib/server/validate";

// ?year=2027 untuk riwayat setahun; tanpa parameter berarti yang belum selesai.
export const GET = guarded("any", async ({ req, store }) => json({ data: await ops(store).listMaintenance(rangeOf(req)) }));

export const POST = guarded("any", async ({ req, store, me }) => {
  const { data, parts } = await maintenanceInput(await body(req), store.listCars);
  const id = await ops(store).saveMaintenance(null, data, parts, me.username);
  audit(me.username, "maintenance.create", String(id));
  return json({ id }, 201);
});

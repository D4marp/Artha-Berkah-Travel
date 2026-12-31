import { audit, body, guarded, json, noContent } from "@/lib/server/http";
import { ops } from "@/lib/server/ops";
import { idInput, maintenanceInput } from "@/lib/server/validate";

type P = { id: string };

export const PUT = guarded<P>("any", async ({ req, params, store, me }) => {
  const { data, parts } = await maintenanceInput(await body(req), store.listCars);
  const id = await ops(store).saveMaintenance(idInput(params.id), data, parts, me.username);
  audit(me.username, "maintenance.update", String(id));
  return json({ id });
});

export const DELETE = guarded<P>("admin", async ({ params, store, me }) => {
  await ops(store).deleteMaintenance(idInput(params.id));
  audit(me.username, "maintenance.delete", params.id);
  return noContent();
});

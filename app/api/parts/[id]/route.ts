import { ApiError } from "@/lib/server/auth";
import { audit, body, guarded, json, noContent } from "@/lib/server/http";
import { ops } from "@/lib/server/ops";
import { idInput, partInput } from "@/lib/server/validate";

type P = { id: string };
const missing = () => new ApiError(404, "Sparepart tidak ditemukan");

export const PUT = guarded<P>("any", async ({ req, params, store, me }) => {
  const id = idInput(params.id);
  if (!(await ops(store).updatePart(id, partInput(await body(req))))) throw missing();
  audit(me.username, "part.update", params.id);
  return json({ id });
});

export const DELETE = guarded<P>("admin", async ({ params, store, me }) => {
  if (!(await ops(store).deletePart(idInput(params.id)))) throw missing();
  audit(me.username, "part.delete", params.id);
  return noContent();
});

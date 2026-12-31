import { audit, guarded, noContent } from "@/lib/server/http";
import { ops } from "@/lib/server/ops";
import { idInput } from "@/lib/server/validate";

export const DELETE = guarded<{ id: string }>("admin", async ({ params, store, me }) => {
  await ops(store).undoMove(idInput(params.id));
  audit(me.username, "part.undo", params.id);
  return noContent();
});

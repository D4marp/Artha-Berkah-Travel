import { audit, body, guarded, json } from "@/lib/server/http";
import { ops } from "@/lib/server/ops";
import { idInput, moveInput } from "@/lib/server/validate";

export const POST = guarded<{ id: string }>("any", async ({ req, params, store, me }) => {
  const input = moveInput(await body(req));
  const id = await ops(store).movePart(idInput(params.id), input, me.username);
  audit(me.username, `part.${input.kind}`, `${params.id}:${id}`);
  return json({ id }, 201);
});

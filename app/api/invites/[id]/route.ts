import { ApiError } from "@/lib/server/auth";
import { audit, guarded, noContent } from "@/lib/server/http";

export const DELETE = guarded<{ id: string }>("admin", async ({ params, store, me }) => {
  if (!(await store.deleteInvite(params.id))) throw new ApiError(404, "Undangan tidak ditemukan");
  audit(me.username, "invite.revoke", params.id);
  return noContent();
});

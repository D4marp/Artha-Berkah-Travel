import { randomBytes } from "node:crypto";
import { ApiError, hashInvite, newInviteCode } from "@/lib/server/auth";
import { audit, body, guarded, json } from "@/lib/server/http";

export const GET = guarded("admin", async ({ store }) => {
  const data = (await store.listInvites()).map(({ code_hash: _, ...rest }) => rest);
  return json({ data, total: data.length });
});

export const POST = guarded("admin", async ({ req, store, me }) => {
  const { role } = await body(req);
  if (role !== "staff" && role !== "admin") throw new ApiError(422, "Pilih peran Staf atau Administrator");
  if ((await store.listInvites()).length >= 50) throw new ApiError(429, "Terlalu banyak undangan aktif. Cabut yang tidak dipakai dulu.");
  const code = newInviteCode();
  const invite = { id: randomBytes(4).toString("hex"), code_hash: hashInvite(code)!, role, created_by: me.username, expires_at: new Date(Date.now() + 24 * 3600_000).toISOString() } as const;
  await store.createInvite(invite);
  audit(me.username, "invite.create", `${invite.id}:${role}`);
  return json({ id: invite.id, code, role, expires_at: invite.expires_at }, 201); // kode hanya ditampilkan sekali
});

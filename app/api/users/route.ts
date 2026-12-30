import { rootAccounts } from "@/lib/server/auth";
import { guarded, json } from "@/lib/server/http";

export const GET = guarded("admin", async ({ store }) => {
  const data = [...(await rootAccounts()), ...(await store.listStaff()).map((s) => ({ ...s, root: false }))].map((a) => ({ username: a.username, name: a.name, role: a.role, root: !!a.root, created_at: a.created_at }));
  return json({ data, total: data.length });
});

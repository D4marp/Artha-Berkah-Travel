import { guarded, json } from "@/lib/server/http";

export const GET = guarded("any", async ({ me }) => json({ username: me.username, name: me.name, role: me.role }));

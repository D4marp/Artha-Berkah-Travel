import { guarded, json } from "@/lib/server/http";
import { ops } from "@/lib/server/ops";
import { yearInput } from "@/lib/server/validate";

export const GET = guarded("admin", async ({ req, store }) => json({ data: await ops(store).recap(yearInput(new URL(req.url).searchParams.get("year"))) }));

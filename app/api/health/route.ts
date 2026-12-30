import { json } from "@/lib/server/http";
import { getStore } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = getStore();
  if (!store) return json({ status: "error", database: "belum dihubungkan" }, 503);
  try {
    await store.listCars();
    return json({ status: "ok", database: process.env.SUPABASE_URL ? "supabase" : "lokal" });
  } catch (err) {
    console.error(err);
    return json({ status: "error", database: "tidak dapat dihubungi" }, 503);
  }
}

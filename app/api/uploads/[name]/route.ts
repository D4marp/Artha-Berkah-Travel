import { readFile } from "node:fs/promises";
import path from "node:path";
import { LOCAL_DIR } from "@/lib/server/store";

// Hanya untuk foto yang diunggah saat pengembangan lokal. Di produksi foto disajikan Supabase Storage.
const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const match = /^[a-f0-9]{32}\.(jpg|png|webp)$/.exec(name);
  const file = match && process.env.NODE_ENV === "development" ? await readFile(path.join(/*turbopackIgnore: true*/ LOCAL_DIR, "uploads", name)).catch(() => null) : null;
  if (!match || !file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file), { headers: { "Content-Type": TYPES[match[1]], "Cache-Control": "public, max-age=31536000, immutable" } });
}

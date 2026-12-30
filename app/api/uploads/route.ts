import { ApiError } from "@/lib/server/auth";
import { audit, guarded, json } from "@/lib/server/http";
import { sniffImage } from "@/lib/server/validate";

const MAX = 4 * 1024 * 1024; // batas badan permintaan Vercel 4,5 MB

export const POST = guarded("admin", async ({ req, store, me }) => {
  if (Number(req.headers.get("content-length") ?? 0) > MAX + 64 * 1024) throw new ApiError(413, "Foto terlalu besar (maksimal 4 MB)");
  const file = await req.formData().then((f) => f.get("file")).catch(() => null);
  if (!(file instanceof File)) throw new ApiError(400, "Pilih satu foto untuk diunggah");
  if (file.size > MAX) throw new ApiError(413, "Foto terlalu besar (maksimal 4 MB)");
  const bytes = Buffer.from(await file.arrayBuffer());
  const kind = sniffImage(bytes);
  if (!kind) throw new ApiError(415, "Hanya JPG, PNG, atau WebP yang diizinkan");
  const path = await store.savePhoto(bytes, kind.ext, kind.type);
  audit(me.username, "upload.create", path);
  return json({ path }, 201);
});

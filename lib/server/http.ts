import "server-only";
import { revalidatePath } from "next/cache";
import { ApiError, accountFrom, requireStore, type Account } from "./auth";
import type { Store } from "./store";

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
export const noContent = () => new Response(null, { status: 204 });

type Ctx<P> = { params: Promise<P> };
type Args<P> = { req: Request; params: P; store: Store; me: Account };

function handle(err: unknown) {
  if (err instanceof ApiError) return json({ error: err.message }, err.status);
  console.error(err);
  return json({ error: "Terjadi kesalahan di server. Coba lagi." }, 500);
}

// Route tanpa login.
export function open<P = object>(fn: (a: Omit<Args<P>, "me">) => Promise<Response>) {
  return async (req: Request, ctx: Ctx<P>) => {
    try {
      return await fn({ req, params: await ctx.params, store: requireStore() });
    } catch (err) {
      return handle(err);
    }
  };
}

// Route untuk pengguna yang login; `role: "admin"` membatasi ke administrator.
export function guarded<P = object>(role: "admin" | "any", fn: (a: Args<P>) => Promise<Response>) {
  return open<P>(async (a) => {
    const me = await accountFrom(a.req);
    if (!me) throw new ApiError(401, "Login diperlukan");
    if (role === "admin" && me.role !== "admin") throw new ApiError(403, "Tidak punya akses untuk tindakan ini");
    return fn({ ...a, me });
  });
}

export async function body(req: Request): Promise<Record<string, unknown>> {
  const text = await req.text();
  if (text.length > 100_000) throw new ApiError(413, "Data terlalu besar");
  try {
    const data = JSON.parse(text);
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {}
  throw new ApiError(400, "Permintaan tidak valid");
}

// Di Vercel x-real-ip diisi platform dan tidak bisa dipalsukan pengunjung.
export const clientIp = (req: Request) => req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "local";

export const audit = (me: string, action: string, target: string) => console.info(JSON.stringify({ audit: action, user: me, target }));

// Halaman publik disimpan statis; panggil ini setelah katalog berubah.
export const refreshSite = () => revalidatePath("/", "layout");

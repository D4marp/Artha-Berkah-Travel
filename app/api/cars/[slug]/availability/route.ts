import { toApi } from "@/lib/cars";
import { ApiError } from "@/lib/server/auth";
import { audit, body, guarded, json, refreshSite } from "@/lib/server/http";

export const PATCH = guarded<{ slug: string }>("any", async ({ req, params, store, me }) => {
  const { available } = await body(req);
  if (typeof available !== "boolean") throw new ApiError(400, "Status ketersediaan tidak valid");
  const car = await store.updateCar(params.slug, { available });
  if (!car) throw new ApiError(404, "Mobil tidak ditemukan");
  audit(me.username, "car.availability", `${car.slug}:${available}`);
  refreshSite();
  return json(toApi(car));
});

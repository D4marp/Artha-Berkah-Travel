import { toApi } from "@/lib/cars";
import { ApiError } from "@/lib/server/auth";
import { audit, body, guarded, json, open, refreshSite } from "@/lib/server/http";
import { carInput, slugInput } from "@/lib/server/validate";

export const GET = open(async ({ store }) => {
  const data = (await store.listCars()).map(toApi);
  return json({ data, total: data.length });
});

export const POST = guarded("admin", async ({ req, store, me }) => {
  const b = await body(req);
  const input = carInput(b);
  const car = await store.createCar({ ...input, slug: slugInput(b.slug), available: input.available ?? true });
  if (car === "taken") throw new ApiError(409, "Slug sudah dipakai mobil lain");
  audit(me.username, "car.create", car.slug);
  refreshSite();
  return json(toApi(car), 201);
});

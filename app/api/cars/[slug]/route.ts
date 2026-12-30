import { toApi } from "@/lib/cars";
import { ApiError } from "@/lib/server/auth";
import { audit, body, guarded, json, noContent, open, refreshSite } from "@/lib/server/http";
import { carInput } from "@/lib/server/validate";

type P = { slug: string };
const missing = () => new ApiError(404, "Mobil tidak ditemukan");

export const GET = open<P>(async ({ params, store }) => {
  const car = (await store.listCars()).find((c) => c.slug === params.slug);
  if (!car) throw missing();
  return json(toApi(car));
});

export const PUT = guarded<P>("admin", async ({ req, params, store, me }) => {
  const b = await body(req);
  if (b.slug !== undefined && b.slug !== params.slug) throw new ApiError(422, "Slug tidak dapat diubah karena dipakai sebagai alamat halaman");
  const { available, ...rest } = carInput(b);
  const car = await store.updateCar(params.slug, available === undefined ? rest : { ...rest, available });
  if (!car) throw missing();
  audit(me.username, "car.update", car.slug);
  refreshSite();
  return json(toApi(car));
});

export const DELETE = guarded<P>("admin", async ({ params, store, me }) => {
  if (!(await store.deleteCar(params.slug))) throw missing();
  audit(me.username, "car.delete", params.slug);
  refreshSite();
  return noContent();
});

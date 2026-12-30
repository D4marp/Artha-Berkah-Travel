import type { Car } from "@/data/cars";

// Bentuk mobil di API dan database (rental_type), diterjemahkan ke bentuk yang dipakai tampilan.
export type ApiCar = Omit<Car, "rentalType" | "badge"> & { rental_type: Car["rentalType"]; badge?: string };

export function fromApi({ rental_type, badge, features, ...c }: ApiCar): Car {
  return { ...c, rentalType: rental_type, badge: badge || undefined, features: features ?? [] };
}

export function toApi({ rentalType, badge, ...c }: Car): ApiCar {
  return { ...c, rental_type: rentalType, badge: badge ?? "" };
}

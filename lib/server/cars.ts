import "server-only";
import { cache } from "react";
import { cars as seedCars, type Car } from "@/data/cars";
import { getStore } from "./store";

// Katalog untuk halaman publik. Tanpa penyimpanan (Supabase belum diisi) memakai data awal.
export const getCars = cache(async (): Promise<Car[]> => (await getStore()?.listCars()) ?? seedCars);

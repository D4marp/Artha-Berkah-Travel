import { BRAND_NAME, DRIVER_FEE_PER_DAY, WA_NUMBER } from "@/data/business";
import type { Car } from "@/data/cars";

export type Mode = "Lepas Kunci" | "Dengan Driver";

// Setiap pesan otomatis diawali sapaan dengan nama usaha.
export function waLink(message: string) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Halo ${BRAND_NAME}, ${message}`)}`;
}

// Mobil "Dengan Sopir" sudah termasuk driver; mobil lepas kunci +driver bila dipilih.
export function dailyPrice(car: Car, mode: Mode) {
  const driverExtra = mode === "Dengan Driver" && car.rentalType === "Lepas Kunci" ? DRIVER_FEE_PER_DAY : 0;
  return car.price + driverExtra;
}

export const rp = (n: number) => `Rp ${new Intl.NumberFormat("id-ID").format(n)}`;

export const typeGroups: { label: string; match: (category: string) => boolean }[] = [
  { label: "Semua tipe", match: () => true },
  { label: "City Car", match: (c) => c === "City Car" },
  { label: "MPV", match: (c) => c.includes("MPV") },
  { label: "SUV", match: (c) => c === "Premium SUV" },
  { label: "Mobil Listrik", match: (c) => c === "Mobil Listrik" },
  { label: "Minibus", match: (c) => c === "Minibus" },
  { label: "Executive", match: (c) => c === "Executive" },
];

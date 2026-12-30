import "server-only";
import type { Car } from "@/data/cars";
import { ApiError } from "./auth";

const fail = (message: string): never => {
  throw new ApiError(422, message);
};
const CONTROL = /[\u0000-\u001f\u007f-\u009f]/;

export function text(value: unknown, label: string, max: number, min = 1) {
  const s = typeof value === "string" ? value.trim() : "";
  const n = [...s].length;
  if (n < min || n > max) fail(min ? `${label} wajib diisi (${min > 1 ? `${min} sampai ` : "maksimal "}${max} karakter)` : `${label} maksimal ${max} karakter`);
  if (CONTROL.test(s)) fail(`${label} mengandung karakter yang tidak valid`);
  return s;
}

const int = (value: unknown, min: number, max: number, message: string) => (Number.isInteger(value) && (value as number) >= min && (value as number) <= max ? (value as number) : fail(message));

export function carInput(b: Record<string, unknown>): Omit<Car, "slug" | "available"> & { available?: boolean } {
  const image = text(b.image, "Foto", 300);
  const local = image.startsWith("/") && !image.startsWith("//") && !image.includes("..") && !image.includes("\\");
  if (!local && !/^https:\/\/[^\s"'<>]+$/.test(image)) fail('Foto harus berupa path seperti "/mobil.jpg" atau URL https');
  if (b.rental_type !== "Lepas Kunci" && b.rental_type !== "Dengan Sopir") fail("Jenis layanan harus Lepas Kunci atau Dengan Sopir");
  const features = Array.isArray(b.features) ? b.features.filter((f) => typeof f !== "string" || f.trim()) : [];
  if (features.length > 12) fail("Fasilitas maksimal 12 item");
  if (b.available !== undefined && typeof b.available !== "boolean") fail("Status ketersediaan tidak valid");
  return {
    name: text(b.name, "Nama mobil", 80),
    category: text(b.category, "Kategori", 40),
    price: int(b.price, 10_000, 100_000_000, "Harga per hari harus antara Rp10.000 dan Rp100.000.000"),
    seats: int(b.seats, 1, 60, "Jumlah kursi harus 1 sampai 60"),
    transmission: text(b.transmission, "Transmisi", 30),
    fuel: text(b.fuel, "Bahan bakar", 30),
    image,
    rentalType: b.rental_type as Car["rentalType"],
    badge: text(b.badge ?? "", "Lencana", 30, 0) || undefined,
    features: features.map((f) => text(f, "Setiap fasilitas", 60)),
    available: b.available as boolean | undefined,
  };
}

export function slugInput(value: unknown) {
  const s = typeof value === "string" ? value.trim().toLowerCase() : "";
  return s.length >= 2 && s.length <= 60 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) ? s : fail("Slug hanya huruf kecil, angka, dan tanda hubung (contoh: avanza-veloz)");
}

// Tipe foto dibaca dari isi file, bukan dari nama atau klaim browser. SVG sengaja ditolak.
export function sniffImage(b: Buffer): { ext: string; type: string } | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: ".jpg", type: "image/jpeg" };
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: ".png", type: "image/png" };
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return { ext: ".webp", type: "image/webp" };
  return null;
}

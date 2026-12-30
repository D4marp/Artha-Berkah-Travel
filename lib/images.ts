// Foto mobil: berkas di public ("/fleet-mpv.jpg"), unggahan lokal ("/api/uploads/x.jpg"), atau URL https
// (Supabase Storage). Dua yang terakhir dimuat apa adanya, tanpa pengoptimal gambar Next.js.
export const carImage = (src: string) => ({ src, unoptimized: src.startsWith("/api/uploads/") || src.startsWith("https://") });

// Foto bawaan ini dipakai banyak mobil, jadi halaman memberi tahu bahwa itu ilustrasi.
export const isStockPhoto = (src: string) => ["/fleet-suv.jpg", "/fleet-mpv.jpg", "/fleet-van.jpg"].includes(src);

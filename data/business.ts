// Data bisnis yang tampil di website. Isi dengan data ASLI klien.
// Nilai yang dibiarkan null / kosong tidak akan ditampilkan sebagai klaim.

// Ganti nama usaha cukup di sini: judul halaman, footer, pesan WhatsApp, dan dashboard ikut berubah.
export const BRAND_NAME = "Artha Berkah Travel";
export const BRAND_TAGLINE = "Transportation - Rentcar - Tour & Travel";

export const WA_NUMBER = "6281362218168";
export const PHONE_DISPLAY = "0813-6221-8168";
export const PHONE_HREF = "tel:+6281362218168";
export const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=-7.0642941%2C110.4161471";
export const MAPS_EMBED_URL = "https://www.google.com/maps?q=-7.0642941%2C110.4161471&z=17&output=embed";
export const ADDRESS_LINES = ["Jl. Sukun I No.46, Srondol Wetan", "Banyumanik, Semarang 50264"];

// Video latar hero (opsional): MP4 H.264, tanpa suara, loop, idealnya < 5 MB. null = pakai foto.
// Saat ini rangkaian tiga klip Pexels (gratis untuk komersial), loop 14 detik, 900p:
// 1. Gunung Sumbing, Jawa Tengah (41083596) dan 2. jalan desa dataran tinggi Jawa Tengah (41083586), Rizky Oktavian.
// 3. Jalan pedesaan Indonesia dari dalam mobil (4832679), Tom Fisk; provinsinya tidak disebut pembuatnya.
export const HERO_VIDEO: string | null = "/hero-jateng.mp4";
// Bingkai pertama video: dasar tampilan sebelum video siap, dan cadangan bila video gagal/dimatikan.
export const HERO_POSTER = "/hero-jateng.jpg";
// Potongan tegak untuk ponsel: lebih ringan dan gunungnya tidak terpotong.
export const HERO_VIDEO_MOBILE: string | null = "/hero-jateng-hp.mp4";
export const HERO_POSTER_MOBILE = "/hero-jateng-hp.jpg";
export const HERO_VIDEO_CREDIT: { text: string; href: string } | null = { text: "Video: Rizky Oktavian, Tom Fisk / Pexels", href: "https://www.pexels.com/video/serene-aerial-view-of-mount-sumbing-landscape-41083596/" };

// Harus sama dengan biaya pengemudi di backend (backend/main.go).
export const DRIVER_FEE_PER_DAY = 250000;

// Biaya antar per lokasi (Rp). null = belum ditetapkan, ditampilkan sebagai
// "Dikonfirmasi CS" dan tidak dimasukkan ke total.
export const deliveryOptions: { id: string; label: string; fee: number | null }[] = [
  { id: "kantor", label: "Ambil di kantor (Banyumanik)", fee: 0 },
  { id: "bandara", label: "Bandara Ahmad Yani", fee: null },
  { id: "tawang", label: "Stasiun Semarang Tawang", fee: null },
  { id: "poncol", label: "Stasiun Semarang Poncol", fee: null },
  { id: "hotel", label: "Hotel / alamat di Semarang", fee: null },
];

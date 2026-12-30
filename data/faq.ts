export const faqGroups: { id: string; title: string; items: [string, string][] }[] = [
  {
    id: "pemesanan",
    title: "Pemesanan dan syarat",
    items: [
      ["Apa syarat menyewa mobil?", "Untuk lepas kunci, siapkan KTP, SIM A aktif, dan dokumen pendukung. Untuk sewa dengan driver cukup data pemesan. Syarat bisa berbeda menurut jenis mobil dan durasi."],
      ["Apakah tersedia driver?", "Ya. Semua mobil bisa disewa dengan driver. Minibus dan mobil executive selalu termasuk driver."],
      ["Bisa pesan mendadak?", "Bisa selama unitnya tersedia. Pilihan mobil lebih banyak jika Anda memesan paling lambat sehari sebelumnya."],
    ],
  },
  {
    id: "biaya",
    title: "Harga dan pembayaran",
    items: [
      ["Apa saja yang belum termasuk harga sewa?", "BBM, tol, parkir, dan akomodasi driver untuk perjalanan luar kota."],
      ["Bagaimana cara membayar?", "Total biaya dan metode pembayaran dikonfirmasi lewat WhatsApp setelah unit dipastikan tersedia."],
      ["Apakah ada deposit?", "Beberapa sewa lepas kunci memerlukan deposit, yang dikembalikan setelah mobil selesai diperiksa."],
    ],
  },
  {
    id: "perjalanan",
    title: "Serah terima dan perjalanan",
    items: [
      ["Apakah mobil bisa diantar?", "Bisa, ke bandara, stasiun, hotel, atau alamat Anda di Kota Semarang. Biaya antar dikonfirmasi sebelum Anda membayar."],
      ["Boleh dibawa ke luar kota?", "Boleh. Sampaikan rutenya saat memesan agar kami bisa menyiapkan mobil yang sesuai."],
      ["Bagaimana kalau ada kendala di jalan?", "Hubungi nomor telepon atau WhatsApp kami, tersedia 24 jam."],
    ],
  },
];

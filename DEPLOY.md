# Memasang ke Vercel dan Supabase

Situs, dashboard, dan API berjalan di satu proyek Vercel. Tidak perlu VPS.

## 1. Supabase

1. Buat proyek baru, pilih region Singapore.
2. Buka **SQL Editor**, jalankan isi `supabase/schema.sql`, lalu `supabase/operasional.sql` (booking, pembukuan, perbaikan, sparepart). Keduanya aman dijalankan ulang.
3. Opsional: periksa harga di `supabase/seed.sql`, lalu jalankan untuk mengisi 13 mobil awal. Bila dilewati, tambahkan mobil lewat dashboard.
4. Buka **Project Settings > API Keys**. Catat Project URL dan **secret key** (`sb_secret_...`).

Secret key memberi akses penuh ke data. Simpan hanya di Vercel, jangan di kode, chat, atau variabel berawalan `NEXT_PUBLIC_`.

## 2. Vercel

1. **Add New > Project**, pilih repo ini. Pengaturan build tidak perlu diubah.
2. Isi **Environment Variables**:

| Nama | Isi |
| --- | --- |
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SECRET_KEY` | Secret key |
| `AUTH_SECRET` | Hasil `openssl rand -hex 32` |
| `ADMIN_USERNAME` | Nama login administrator |
| `ADMIN_NAME` | Nama yang tampil di dashboard |
| `ADMIN_PASSWORD` | Minimal 12 karakter, tanpa nama usaha atau kata umum. Jangan pakai password lama |
| `NEXT_PUBLIC_SITE_URL` | Alamat situs, diisi setelah domain aktif |

3. Region `arn1` (Stockholm, sama dengan proyek Supabase saat ini; ganti bila database dipindah) dan pemeriksaan harian `/api/health` (supaya proyek gratis Supabase tidak dijeda karena sepi) sudah diatur di `vercel.json`.
4. Deploy. Variabel yang diubah baru berlaku setelah **Redeploy**.

## 3. Periksa

1. `/api/health` menampilkan status ok.
2. Login di `/login`, tambah satu mobil beserta fotonya, lalu lihat di `/armada`.
3. Buat undangan staf di **Dashboard > Pengguna**.

## Bila ada masalah

- **Login gagal dengan pesan server belum siap (503):** ada variabel yang kosong atau terlalu lemah.
- **Semua orang keluar dari dashboard:** `AUTH_SECRET` atau `ADMIN_PASSWORD` berubah. Login lagi.
- **Cadangan data:** paket gratis Supabase tidak menyediakan backup otomatis yang bisa diunduh. Ekspor semua tabel secara berkala dari Table Editor, terutama `transactions` dan `bookings`. Pembukuan juga bisa diunduh untuk Excel dari dashboard.

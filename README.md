# Artha Berkah Travel

Website rental mobil dan travel di Semarang. Next.js (situs, dashboard, dan API dalam satu proyek) dengan data di Supabase. Pemesanan lewat WhatsApp; dashboard hanya untuk mengelola mobil dan akun staf.

## Menjalankan di komputer sendiri

```bash
npm install
npm run dev
```

Situs terbuka di `http://localhost:3000`, dashboard di `/login`. Tanpa Supabase, mode development menyimpan data di folder `.data/` dan menyediakan akun demo di halaman login. Akun demo dan penyimpanan lokal tidak aktif di produksi.

Untuk memakai Supabase saat development, salin `.env.example` menjadi `.env.local` dan isi nilainya.

## Memasang ke Vercel dan Supabase

Lihat [DEPLOY.md](DEPLOY.md).

## Struktur

| Lokasi | Isi |
| --- | --- |
| `app/(site)` | Halaman publik |
| `app/dashboard`, `app/login`, `app/daftar` | Halaman staf |
| `app/api` | API |
| `lib/server` | Akses data, login, validasi (hanya server) |
| `supabase/schema.sql` | Tabel, fungsi, dan bucket foto |
| `data/business.ts` | Nama usaha, WhatsApp, alamat, biaya driver |
| `data/trips.ts` | Tujuan luar kota di beranda |
| `design/artha-berkah` | Berkas master logo |

## API

| Endpoint | Akses |
| --- | --- |
| `GET /api/health`, `GET /api/cars` | Publik |
| `POST /api/auth/login` | Publik, dibatasi 10 percobaan per 5 menit per IP |
| `POST /api/auth/register` | Perlu kode undangan |
| `GET /api/auth/me`, `PATCH /api/cars/:slug/availability` | Staf dan admin |
| `POST /api/cars`, `PUT` dan `DELETE /api/cars/:slug`, `POST /api/uploads` | Admin |
| `GET /api/users`, `DELETE /api/users/:username` | Admin |
| `GET` dan `POST /api/invites`, `DELETE /api/invites/:id` | Admin |

## Pemeriksaan

```bash
npm run typecheck
npm run build
npm run test:api
```

`test:api` memerlukan server yang sedang berjalan (bawaan `http://localhost:3001`, ganti dengan `BASE=...`). Tes membuat data uji lalu menghapusnya; satu foto uji berukuran 1 piksel tertinggal di penyimpanan foto.

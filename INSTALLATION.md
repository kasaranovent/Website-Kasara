# Panduan Instalasi Lokal — Mashall Plan

Dokumen ini menjelaskan langkah-langkah untuk menyiapkan, menginstal, dan menjalankan proyek **Mashall Plan** di lingkungan komputer pengembang (lokal).

---

## 1. Prasyarat Sistem

Sebelum memulai, pastikan perangkat Anda telah memiliki perangkat lunak berikut:
- **Node.js**: Versi 18.0.0 atau yang lebih baru (disarankan LTS 20.x atau 22.x).
- **NPM**: Versi 9.x atau yang lebih baru.
- **Git**: Untuk manajemen versi source code.
- **Peramban Web Modern**: Google Chrome, Mozilla Firefox, Microsoft Edge, atau Safari.

Untuk memeriksa versi di terminal / PowerShell:
```bash
node -v
npm -v
git --version
```

---

## 2. Instalasi Dependensi Proyek

Buka terminal pada direktori proyek (`d:\Aplikasi Keuangan\Mashall Plan`), kemudian jalankan:

```bash
npm install
```

Proses ini akan mengunduh dan memasang seluruh paket frontend (React, Tailwind CSS, Lucide Icons), backend serverless framework (Hono), serta utilitas Cloudflare Wrangler.

---

## 3. Menjalankan Mode Pengembangan Frontend (Vite)

Untuk pengujian cepat antarmuka, tata letak, dan logika wizard di browser:

```bash
npm run dev
```

Server pengembangan akan aktif pada alamat:
`http://localhost:3000`

> **Catatan Fitur Mock Cerdas:** Dalam mode `npm run dev` tanpa koneksi backend Cloudflare aktif, aplikasi secara otomatis mengaktifkan *fallback memory-store* interaktif. Anda dapat menguji wizard 5 tahap, filter katalog, pembacaan detail aplikasi, pengujian login admin, hingga perhitungan SHA-256 berkas APK secara langsung di browser tanpa error jaringan!

---

## 4. Menjalankan Full-Stack Lokal dengan Cloudflare Wrangler

Jika Anda ingin menguji integrasi nyata backend Cloudflare Pages Functions (`/functions/api/[[route]].ts`) yang terhubung langsung ke basis data lokal **Cloudflare D1** dan bucket lokal **Cloudflare R2**:

### Langkah A: Inisialisasi Database D1 Lokal
Jalankan file migrasi untuk membuat tabel relasional di database lokal:
```bash
npm run d1:init
```

### Langkah B: Masukkan Data Awal (Seed Data)
Masukkan data awal kategori pengguna, platform aplikasi, dan pengaturan dasar:
```bash
npm run d1:seed
```

### Langkah C: Jalankan Server Halaman & API
Pastikan proyek telah di-build terlebih dahulu:
```bash
npm run build
```

Kemudian jalankan emulator lokal Cloudflare Pages:
```bash
npm run pages:dev
```

Wrangler akan memuat frontend dari folder `dist/` dan mengeksekusi fungsi API edge secara lokal dengan D1 dan R2 bindings yang aktif.

---

## 5. Akses Akun Administrator

1. Buka rute `/admin` pada peramban web (misal: `http://localhost:3000/admin`).
2. **Jika database baru diinisialisasi:**
   - Klik tautan **"Inisialisasi Admin Baru jika database baru dibuat"**.
   - Masukkan username, email, dan kata sandi (minimal 8 karakter).
   - Sistem akan mengenkripsi kata sandi menggunakan algoritma **PBKDF2 dengan salt acak 16 byte** dan menyimpan akun ke tabel `admins`.
3. **Jika menggunakan mode preview/demo:**
   - Masukkan Username: `admin`
   - Masukkan Kata Sandi: `admin123`

---

## 6. Perintah Script yang Tersedia

| Perintah | Deskripsi |
|---|---|
| `npm run dev` | Menjalankan Vite dev server pada port 3000 |
| `npm run build` | Menjalankan pemeriksaan TypeScript (`tsc`) dan build produksi Vite ke folder `dist/` |
| `npm run preview` | Meninjau hasil build folder `dist/` secara lokal |
| `npm run pages:dev` | Menjalankan emulator Cloudflare Pages Functions lokal dengan binding D1 & R2 |
| `npm run d1:init` | Menjalankan migrasi skema tabel D1 (`migrations/0001_initial_schema.sql`) |
| `npm run d1:seed` | Mengisi data referensi awal kategori, platform & pengaturan (`migrations/0002_seed_data.sql`) |


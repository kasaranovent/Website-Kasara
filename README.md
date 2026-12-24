# Mashall Plan — Platform Katalog & Distribusi Aplikasi Keuangan

Platform web profesional yang berfungsi sebagai pusat penyediaan, katalog, pemilihan terarah (*wizard*), dan distribusi aplikasi pengelolaan keuangan bagi individu, UMKM, usahawan kuliner semi-manufaktur, perusahaan, serta yayasan dan organisasi nirlaba.

Website ini dibangun menggunakan stack **React + TypeScript + Vite + Tailwind CSS** di sisi frontend, serta berjalan di atas infrastruktur serverless **Cloudflare Pages, Cloudflare Workers, Cloudflare D1 (Database SQL), dan Cloudflare R2 (Penyimpanan Berkas APK)**. Seluruh arsitektur dapat di-deploy dengan biaya awal **Rp0** dalam batas kuota gratis Cloudflare.

---

## 📑 Daftar Isi
1. [Fitur Utama](#-fitur-utama)
2. [Alur Wizard Pemilihan](#-alur-wizard-pemilihan)
3. [Teknologi & Arsitektur](#-teknologi--arsitektur)
4. [Struktur Direktori](#-struktur-direktori)
5. [Panduan Menjalankan Proyek Secara Lokal](#-panduan-menjalankan-proyek-secara-lokal)
6. [Dokumentasi Tambahan](#-dokumentasi-tambahan)
7. [Lisensi & Etika Platform](#-lisensi--etika-platform)

---

## 🚀 Fitur Utama

### Pengunjung (Publik)
- **Beranda Interaktif:** Hero section, latar belakang filosofi Mashall Plan, kartu alur kerja 3 langkah, keunggulan offline-first, dan daftar aplikasi terbaru.
- **Tentang Kami:** Filosofi nama yang diinspirasi dari gagasan rekonstruksi ekonomi Marshall Plan untuk kemandirian finansial riil.
- **Wizard Buat/Pilih Aplikasi Keuangan (5 Tahap):** Sistem pengarah cerdas bertahap untuk mencocokkan jenis bisnis dengan aplikasi yang tepat (termasuk alur khusus dagang retail, kuliner semi-manufaktur, jasa, dan yayasan nirlaba).
- **Katalog & Detail Aplikasi:**
  - Pencarian kata kunci & filter multi-kategori serta platform.
  - Kartu detail lengkap dengan deskripsi, spesifikasi sistem, indikator offline 100%, ukuran file, dan riwayat versi.
  - **Verifikasi Integritas SHA-256:** Menampilkan checksum resmi beserta panduan verifikasi perintah di PowerShell & Terminal.
  - Unduh langsung APK Android atau buka aplikasi web.
- **Formulir Hubungi Kami:** Terhubung langsung ke database Cloudflare D1 untuk konsultasi pembukuan dan permintaan aplikasi khusus.

### Pengelola (Admin Panel — `/admin`)
- **Autentikasi Aman:** Password di-hash menggunakan PBKDF2 dengan salt kriptografis dan 100.000 iterasi. Token sesi ditandatangani HMAC-SHA256.
- **Dashboard Ringkasan:** Statistik jumlah aplikasi, status published vs draft, berkas tersimpan di Cloudflare R2, kuota penyimpanan, dan pesan masuk belum dibaca.
- **Manajemen Aplikasi:** Tambah, edit, cari, filter, hapus permanen (dengan konfirmasi modal), serta ubah status publish/draft.
- **Upload APK ke Cloudflare R2:**
  - Pengecekan ekstensi file dan batas ukuran (default 50 MB, dapat dikonfigurasi).
  - Validasi *magic bytes* biner arsip ZIP/APK (`0x50 0x4B 0x03 0x04`).
  - Perhitungan biner SHA-256 hash secara riil.
  - Penyimpanan berkas fisik ke Cloudflare R2 dan pencatatan metadata versi ke Cloudflare D1.
- **Manajemen Versi:** Riwayat rilis, penandaan versi terbaru (*is_latest*), catatan rilis (*release notes*), dan penghapusan berkas lama di R2.
- **Kotak Pesan Kontak:** Mengelola pesan masuk dari form Hubungi Kami (tandai dibaca / dibalas).
- **Pengaturan Platform:** Konfigurasi nama platform, slogan, kontak email, WhatsApp, alamat, dan batas upload APK.

---

## 🧭 Alur Wizard Pemilihan

Sistem Wizard dirancang sesuai spesifikasi ketat:

```
[Tahap 1: Pilih Kategori]
   │
   ├── Keuangan Pribadi ──────────────────────────────┐
   │                                                  │
   ├── UMKM / Usaha Menengah & Perusahaan             │
   │      │                                           │
   │      ▼                                           │
   │   [Tahap 2: Jenis Usaha]                         │
   │      ├── Usaha Dagang ──► [Tahap 3: Klasifikasi] │
   │      │                       ├── Dagang Murni ───┼──► [Tahap 4: Pilih Platform]
   │      │                       └── Semi-Manufaktur ┘           │ (Android Offline,
   │      ├── Usaha Manufaktur ───────────────────────┘           │  Desktop Offline,
   │      └── Usaha Jasa ─────────────────────────────┘           │  Website, Hybrid)
   │                                                              │
   ├── Yayasan & Organisasi ──► [Alur Khusus Organisasi]          │
   │                               (Sosial, Ormas,                ▼
   │                                Pendidikan, dll) ─────► [Tahap 5: Ringkasan]
   │                                                              │
   └── Kebutuhan Khusus ──► [Langsung ke Hubungi Kami]            ▼
                                                            [Cari Aplikasi Cocok]
                                                                  │
                                                     ┌────────────┴────────────┐
                                                     ▼                         ▼
                                              Aplikasi Cocok           Pesan Jujur Kosong
                                             (Katalog Tepat)          (+ Hubungi Kami)
```

---

## 🛠 Teknologi & Arsitektur

| Komponen | Teknologi | Keterangan |
|---|---|---|
| **Frontend Framework** | React 18 + TypeScript | Komponen modular, performa cepat |
| **Styling** | Tailwind CSS v3 | Desain modern, responsif mobile-first |
| **Icons** | Lucide React | Ikonografi konsisten & ringan |
| **Build Tool** | Vite 5 | HMR instan & bundling optimal |
| **Backend API** | Cloudflare Pages Functions / Hono | Serverless Edge API dengan latensi global rendah |
| **Database** | Cloudflare D1 | Relational SQLite-compatible serverless database |
| **Object Storage** | Cloudflare R2 | Penyimpanan berkas APK S3-compatible tanpa biaya egress |
| **Keamanan** | Web Crypto API | PBKDF2 (100k iter), HMAC-SHA256, SHA-256 Checksum |

---

## 📂 Struktur Direktori

```
Mashall Plan/
├── dist/                          # Hasil build produksi Vite
├── functions/                     # Backend Cloudflare Pages Functions
│   └── api/
│       └── [[route]].ts          # REST API (Auth, Apps, Upload, Download, Contact, Settings)
├── migrations/                    # SQL Database Migrations untuk Cloudflare D1
│   ├── 0001_initial_schema.sql    # Skema tabel relasional & indeks
│   └── 0002_seed_data.sql         # Data awal kategori, platform & pengaturan
├── public/                        # Aset publik statis (logo, sitemap, robots.txt)
├── src/
│   ├── components/                # Komponen UI konsisten & reusable
│   │   ├── AppCard.tsx            # Kartu aplikasi di katalog
│   │   ├── Badge.tsx              # Badge platform & status
│   │   ├── Footer.tsx             # Footer website
│   │   └── Navbar.tsx             # Navigasi & menu responsif
│   ├── lib/
│   │   ├── api.ts                 # Klien API terpadu & fallback offline
│   │   └── constants.ts           # Konstanta wizard, kategori & platform
│   ├── pages/
│   │   ├── Home.tsx               # Halaman Beranda
│   │   ├── About.tsx              # Halaman Tentang Kami
│   │   ├── Wizard.tsx             # Wizard 5 tahap pemilihan aplikasi
│   │   ├── Catalog.tsx            # Katalog & filter aplikasi
│   │   ├── AppDetail.tsx          # Detail aplikasi, unduh APK & SHA-256
│   │   ├── Contact.tsx            # Formulir Hubungi Kami
│   │   └── Admin/
│   │       ├── AdminLogin.tsx     # Login & inisialisasi akun admin
│   │       ├── AdminLayout.tsx    # Layout panel admin & sidebar
│   │       ├── AdminDashboard.tsx # Ringkasan statistik & kuota
│   │       ├── AdminAppsList.tsx  # Tabel manajemen aplikasi
│   │       ├── AdminAppForm.tsx   # Form aplikasi & upload APK ke R2
│   │       ├── AdminMessages.tsx  # Manajemen pesan kontak
│   │       └── AdminSettings.tsx  # Pengaturan identitas & kuota upload
│   ├── types/
│   │   └── index.ts               # Definisi tipe data TypeScript
│   ├── App.tsx                    # Router utama aplikasi
│   ├── index.css                  # Konfigurasi Tailwind CSS
│   └── main.tsx                   # Titik masuk React DOM
├── wrangler.toml                  # Konfigurasi Cloudflare Pages, D1 & R2
├── package.json                   # Dependency & npm scripts
├── tsconfig.json                  # Konfigurasi compiler TypeScript
├── tailwind.config.js             # Tema warna & font styling
├── README.md                      # Dokumentasi utama proyek
├── INSTALLATION.md                # Panduan instalasi lokal
├── DEPLOYMENT.md                  # Panduan publikasi Cloudflare (Rp0)
├── DATABASE.md                    # Dokumentasi skema tabel Cloudflare D1
└── SECURITY.md                    # Panduan standar keamanan sistem
```

---

## ⚡ Panduan Menjalankan Proyek Secara Lokal

### 1. Instalasi Dependensi
Pastikan Node.js (v18+) telah terpasang:
```bash
npm install
```

### 2. Menjalankan Server Pengembangan (Vite)
```bash
npm run dev
```
Buka browser di `http://localhost:3000`.

### 3. Build Produksi
```bash
npm run build
```

Untuk panduan lengkap setup database D1 lokal dan bucket R2 menggunakan Wrangler, silakan baca [INSTALLATION.md](INSTALLATION.md).

---

## 📖 Dokumentasi Tambahan
- **[INSTALLATION.md](INSTALLATION.md):** Petunjuk instalasi lokal dan inisialisasi database D1.
- **[DEPLOYMENT.md](DEPLOYMENT.md):** Panduan langkah demi langkah publikasi ke Cloudflare Pages, D1, dan R2 dengan biaya awal Rp0.
- **[DATABASE.md](DATABASE.md):** Spesifikasi kamus data, relasi foreign key, dan indeks SQL.
- **[SECURITY.md](SECURITY.md):** Implementasi pengamanan password, verifikasi APK, dan sanitasi request.

---

## ⚖️ Lisensi & Etika Platform
Platform Mashall Plan dibangun untuk tujuan pemberdayaan ekonomi dan kemandirian usaha. Tidak diperkenankan menyisipkan kode berbahaya, malware, atau klaim tidak berdasar ke dalam katalog aplikasi yang didistribusikan.


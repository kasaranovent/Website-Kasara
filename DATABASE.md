# Desain & Dokumentasi Basis Data Cloudflare D1 — Mashall Plan

Dokumen ini menyajikan arsitektur data relasional untuk platform **Mashall Plan** menggunakan mesin **Cloudflare D1** (Serverless SQLite dengan replikasi global).

---

## 1. Diagram Relasi Entitas (ERD)

```mermaid
erDiagram
    admins {
        TEXT id PK
        TEXT username UK
        TEXT email UK
        TEXT password_hash
        TEXT salt
        TEXT role
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP last_login_at
    }

    application_categories {
        TEXT id PK
        TEXT name
        TEXT slug UK
        TEXT description
        INTEGER sort_order
        TIMESTAMP created_at
    }

    application_platforms {
        TEXT id PK
        TEXT name
        TEXT slug UK
        TEXT description
        INTEGER sort_order
        TIMESTAMP created_at
    }

    applications {
        TEXT id PK
        TEXT name
        TEXT slug UK
        TEXT short_description
        TEXT full_description
        TEXT icon_url
        TEXT category_id FK
        TEXT business_type
        TEXT business_classification
        TEXT organization_type
        TEXT platform_id FK
        INTEGER is_offline
        INTEGER is_online
        TEXT system_requirements
        TEXT status
        INTEGER featured
        INTEGER sort_order
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    application_versions {
        TEXT id PK
        TEXT application_id FK
        TEXT version_number
        TEXT file_name
        TEXT file_key
        INTEGER file_size
        TEXT sha256_hash
        TEXT download_url
        TEXT release_notes
        INTEGER is_latest
        INTEGER is_active
        TIMESTAMP created_at
    }

    download_logs {
        TEXT id PK
        TEXT application_id FK
        TEXT version_id FK
        TEXT ip_hash
        TEXT user_agent
        TIMESTAMP downloaded_at
    }

    contact_messages {
        TEXT id PK
        TEXT name
        TEXT email
        TEXT subject
        TEXT message
        TEXT status
        TIMESTAMP created_at
    }

    site_settings {
        TEXT key PK
        TEXT value
        TEXT description
        TIMESTAMP updated_at
    }

    admin_audit_logs {
        TEXT id PK
        TEXT admin_id
        TEXT action
        TEXT target_type
        TEXT target_id
        TEXT details
        TIMESTAMP created_at
    }

    application_categories ||--o{ applications : "mengkategorikan"
    application_platforms ||--o{ applications : "menjalankan"
    applications ||--o{ application_versions : "memiliki riwayat"
    applications ||--o{ download_logs : "dicatat pada"
    application_versions ||--o{ download_logs : "diunduh pada"
```

---

## 2. Kamus Data & Spesifikasi Tabel

### Tabel `admins`
Menyimpan data kredensial akun administrator. Kata sandi **TIDAK PERNAH** disimpan dalam bentuk *plaintext*.

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id` | TEXT PRIMARY KEY | Pengenal unik admin (`adm_...`) |
| `username` | TEXT UNIQUE NOT NULL | Nama pengguna untuk login |
| `email` | TEXT UNIQUE NOT NULL | Email admin untuk korespondensi |
| `password_hash` | TEXT NOT NULL | Hash PBKDF2 (100.000 iterasi dengan SHA-256) |
| `salt` | TEXT NOT NULL | Garam kriptografi acak (16 bytes hex) |
| `role` | TEXT NOT NULL | Peran otorisasi (default: `superadmin`) |
| `created_at` | TIMESTAMP | Waktu pembuatan akun |
| `updated_at` | TIMESTAMP | Waktu modifikasi terakhir |
| `last_login_at` | TIMESTAMP | Waktu pencatatan login terakhir |

---

### Tabel `application_categories`
Master data segmentasi entitas pengguna (Keuangan Pribadi, UMKM, Usaha Menengah, Yayasan, Kebutuhan Khusus).

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id` | TEXT PRIMARY KEY | ID kategori (`cat_...`) |
| `name` | TEXT NOT NULL | Nama label kategori |
| `slug` | TEXT UNIQUE NOT NULL | Slug identifikasi (misal: `umkm`, `yayasan`) |
| `description` | TEXT | Keterangan cakupan segmentasi |
| `sort_order` | INTEGER | Urutan tampilan pada UI |
| `created_at` | TIMESTAMP | Waktu pencatatan |

---

### Tabel `application_platforms`
Master data platform aplikasi (Android Offline, Desktop Offline, Website, Offline & Online Hybrid).

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id` | TEXT PRIMARY KEY | ID platform (`plat_...`) |
| `name` | TEXT NOT NULL | Nama platform |
| `slug` | TEXT UNIQUE NOT NULL | Slug platform (misal: `android-offline`, `website`) |
| `description` | TEXT | Keterangan karakteristik platform |
| `sort_order` | INTEGER | Urutan prioritas |
| `created_at` | TIMESTAMP | Waktu pencatatan |

---

### Tabel `applications`
Katalog induk aplikasi keuangan yang didistribusikan.

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id` | TEXT PRIMARY KEY | ID aplikasi unik (`app_...`) |
| `name` | TEXT NOT NULL | Nama resmi aplikasi |
| `slug` | TEXT UNIQUE NOT NULL | Slug URL unik ramah SEO |
| `short_description` | TEXT NOT NULL | Ringkasan fitur untuk kartu katalog |
| `full_description` | TEXT NOT NULL | Penjelasan mendalam untuk halaman detail |
| `icon_url` | TEXT | URL gambar ikon aplikasi (opsional) |
| `category_id` | TEXT NOT NULL (FK) | Relasi ke `application_categories.id` |
| `business_type` | TEXT | Nilai: `dagang`, `manufaktur`, `jasa`, atau NULL |
| `business_classification` | TEXT | Nilai: `dagang_murni`, `semi_manufaktur`, atau NULL |
| `organization_type` | TEXT | Nilai: `sosial`, `kemasyarakatan`, `pendidikan`, `lainnya`, atau NULL |
| `platform_id` | TEXT NOT NULL (FK) | Relasi ke `application_platforms.id` |
| `is_offline` | INTEGER DEFAULT 1 | Nilai 1 jika mendukung operasional offline tanpa internet |
| `is_online` | INTEGER DEFAULT 0 | Nilai 1 jika mendukung koneksi cloud / website |
| `system_requirements` | TEXT | Spesifikasi perangkat minimum (RAM, OS, dll.) |
| `status` | TEXT DEFAULT 'draft' | Status keterlihatan: `draft` atau `published` |
| `featured` | INTEGER DEFAULT 0 | 1 jika masuk sorotan beranda utama |
| `sort_order` | INTEGER DEFAULT 0 | Urutan kustom |
| `created_at` | TIMESTAMP | Waktu pembuatan |
| `updated_at` | TIMESTAMP | Waktu pembaruan |

---

### Tabel `application_versions`
Riwayat versi biner berkas yang diunggah dan disimpan di Cloudflare R2.

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id` | TEXT PRIMARY KEY | ID versi unik (`ver_...`) |
| `application_id` | TEXT NOT NULL (FK) | Relasi ke `applications.id` (ON DELETE CASCADE) |
| `version_number` | TEXT NOT NULL | Nomor versi semantik (misal: `1.2.0`) |
| `file_name` | TEXT NOT NULL | Nama file aman (misal: `mashall-retail-v1.2.0.apk`) |
| `file_key` | TEXT NOT NULL | Key object spesifik pada bucket Cloudflare R2 |
| `file_size` | INTEGER NOT NULL | Ukuran fisik berkas dalam satuan byte |
| `sha256_hash` | TEXT NOT NULL | Checksum heksadesimal SHA-256 hasil hitung biner |
| `download_url` | TEXT | Endpoint unduhan yang di-proxy oleh Worker |
| `release_notes` | TEXT | Catatan perubahan dan perbaikan bug |
| `is_latest` | INTEGER DEFAULT 1 | 1 jika merupakan rilis publik aktif saat ini |
| `is_active` | INTEGER DEFAULT 1 | 0 jika versi dinonaktifkan / ditarik |
| `created_at` | TIMESTAMP | Waktu unggah berkas |

---

### Tabel `download_logs`
Pencatatan statistik pengunduhan berkas aplikasi secara anonim.

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id` | TEXT PRIMARY KEY | ID log transaksi (`dl_...`) |
| `application_id` | TEXT NOT NULL (FK) | Relasi ke `applications.id` |
| `version_id` | TEXT NOT NULL (FK) | Relasi ke `application_versions.id` |
| `ip_hash` | TEXT | Hash IP pengunjung untuk menjaga privasi |
| `user_agent` | TEXT | Info browser / OS perangkat pengunduh |
| `downloaded_at` | TIMESTAMP | Waktu pelaksanaan unduhan |

---

### Tabel `contact_messages`
Penyimpanan pesan masuk dari formulir publik Hubungi Kami.

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id` | TEXT PRIMARY KEY | ID pesan unik (`msg_...`) |
| `name` | TEXT NOT NULL | Nama pengirim pesan |
| `email` | TEXT NOT NULL | Alamat email pemohon |
| `subject` | TEXT NOT NULL | Pokok bahasan / konsultasi |
| `message` | TEXT NOT NULL | Uraian kebutuhan pengguna |
| `status` | TEXT DEFAULT 'unread' | Status penanganan: `unread`, `read`, `replied` |
| `created_at` | TIMESTAMP | Waktu penerimaan formulir |

---

### Tabel `site_settings`
Konfigurasi dinamis platform berbasis pasangan kunci-nilai (*key-value*).

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `key` | TEXT PRIMARY KEY | Kunci pengaturan (misal: `contact_email`, `max_upload_size_mb`) |
| `value` | TEXT NOT NULL | Nilai konfigurasi |
| `description` | TEXT | Keterangan peruntukan konfigurasi |
| `updated_at` | TIMESTAMP | Waktu pembaruan terakhir |

---

## 3. Strategi Pengindeksan (Indexes)

Untuk memastikan respons query tetap berada di bawah 20 milidetik pada kuota gratis Cloudflare D1:
- `idx_applications_slug` pada `applications(slug)`
- `idx_applications_category` pada `applications(category_id)`
- `idx_applications_platform` pada `applications(platform_id)`
- `idx_applications_status` pada `applications(status)`
- `idx_versions_application_id` pada `application_versions(application_id)`
- `idx_versions_is_latest` pada `application_versions(is_latest)`
- `idx_contact_messages_status` pada `contact_messages(status)`


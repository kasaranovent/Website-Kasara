# Panduan Deployment Cloudflare — Mashall Plan (Biaya Awal Rp0)

Panduan ini memandu pemilik proyek dalam melakukan deployment penuh aplikasi web **Mashall Plan** ke jaringan Cloudflare secara gratis (Rp0) memanfaatkan kuota *free tier* tanpa kewajiban membeli domain kustom berbayar.

---

## 1. Ikhtisar Batas Kuota Gratis Cloudflare (*Free Tier*)

Platform Mashall Plan dirancang agar sepenuhnya beroperasi di dalam batas kuota gratis:

| Layanan Cloudflare | Kuota Gratis Bulanan | Kebutuhan Mashall Plan | Keterangan Biaya |
|---|---|---|---|
| **Cloudflare Pages** | Unlimited Bandwidth & Deployments | Hosting antarmuka frontend | **Rp0** Gratis selamanya |
| **Cloudflare Workers** | 100.000 requests / hari | Backend REST API & Routing | **Rp0** Gratis selamanya |
| **Cloudflare D1 (SQL)** | 5.000.000 baris dibaca / hari<br>100.000 baris ditulis / hari | Metadata aplikasi, admin, kontak | **Rp0** Sangat mencukupi |
| **Cloudflare R2** | 10 GB penyimpanan standar / bulan<br>1.000.000 Operasi Kelas A (Upload)<br>10.000.000 Operasi Kelas B (Download) | Penyimpanan berkas biner APK | **Rp0** (Tanpa biaya egress bandwidth) |

> ⚠️ **Catatan Transparansi:** Jika total ukuran seluruh APK yang tersimpan di R2 melebihi 10 GB atau request harian melampaui 100.000, Cloudflare akan mengenakan biaya tambahan per-penggunaan (misal \$0.015 per GB penyimpanan R2 di atas 10 GB). Namun untuk tahap peluncuran dan operasional awal, **biayanya adalah Rp0**.

---

## 2. Tahap Persiapan: Akun & Login Wrangler

### Langkah 2.1: Daftar Akun Cloudflare
1. Buka [https://dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up).
2. Buat akun baru secara gratis (cukup gunakan email dan password).
3. Verifikasi alamat email Anda.

### Langkah 2.2: Login CLI Wrangler di Komputer Anda
Buka terminal proyek dan jalankan perintah:
```bash
npx wrangler login
```
Jendela peramban akan terbuka meminta izin otorisasi. Klik **"Allow"** untuk menghubungkan terminal dengan akun Cloudflare Anda.

---

## 3. Membuat Basis Data Cloudflare D1

Jalankan perintah berikut untuk membuat database D1 di akun Cloudflare Anda:

```bash
npx wrangler d1 create mashall-plan-db
```

Output terminal akan menampilkan informasi seperti berikut:
```text
✅ Successfully created DB 'mashall-plan-db'!

[[d1_databases]]
binding = "DB"
database_name = "mashall-plan-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

**Salin `database_id` yang dihasilkan**, kemudian buka file `wrangler.toml` di direktori proyek dan gantikan nilai `database_id`:
```toml
[[d1_databases]]
binding = "DB"
database_name = "mashall-plan-db"
database_id = "MASUKKAN_DATABASE_ID_ANDA_DISINI"
```

---

## 4. Menjalankan Migrasi Database ke Cloudflare D1 (Remote)

Eksekusi skema tabel dan data referensi awal langsung ke basis data cloud D1 Anda:

```bash
# 1. Buat seluruh tabel relasional
npx wrangler d1 execute mashall-plan-db --remote --file=./migrations/0001_initial_schema.sql

# 2. Isi data kategori pengguna, platform & konfigurasi awal
npx wrangler d1 execute mashall-plan-db --remote --file=./migrations/0002_seed_data.sql
```

Verifikasi bahwa tabel berhasil dibuat:
```bash
npx wrangler d1 execute mashall-plan-db --remote --command="SELECT name, slug FROM application_categories"
```

---

## 5. Membuat Bucket Penyimpanan Cloudflare R2 untuk APK

Jalankan perintah ini untuk membuat bucket R2:

```bash
npx wrangler r2 bucket create mashall-plan-apks
```

> **Catatan Tambahan untuk R2:** Cloudflare memerlukan Anda untuk mengaktifkan R2 di dashboard utama (bagian *R2 Storage*). Jika diminta memasukkan metode pembayaran untuk mengaktifkan R2, Cloudflare tidak akan menagih selama pemakaian tetap berada di bawah 10 GB / bulan.

---

## 6. Build Frontend Aplikasi

Lakukan kompilasi TypeScript dan pembuatan berkas aset statis produksi:

```bash
npm run build
```
Pastikan folder `dist/` terbentuk tanpa error.

---

## 7. Publikasi Proyek ke Cloudflare Pages

Publikasikan folder `dist/` beserta fungsi backend di folder `functions/`:

```bash
npx wrangler pages deploy dist --project-name=mashall-plan
```

Jika ini pertama kalinya, Wrangler akan menanyakan persetujuan pembuatan proyek baru di Cloudflare Pages. Ketik **"Yes"**.

Setelah proses upload selesai, Anda akan menerima URL produksi publik:
`https://mashall-plan.pages.dev`

---

## 8. Mengatur Bindings D1 & R2 pada Cloudflare Pages Dashboard

Agar fungsi backend serverless di Cloudflare Pages dapat berinteraksi dengan database D1 dan bucket R2 di cloud:

1. Buka [Dashboard Cloudflare](https://dash.cloudflare.com/).
2. Masuk ke menu **Workers & Pages** > Pilih proyek **mashall-plan**.
3. Buka tab **Settings** > Pilih submenu **Functions**.
4. **D1 Database Bindings:**
   - Klik **Add binding**.
   - Masukkan *Variable name*: `DB`
   - Pilih *D1 database*: `mashall-plan-db`
5. **R2 Bucket Bindings:**
   - Klik **Add binding**.
   - Masukkan *Variable name*: `APK_BUCKET`
   - Pilih *R2 bucket*: `mashall-plan-apks`
6. **Environment Variables (Rahasia Sesi):**
   - Di submenu **Environment Variables**, klik **Add variable**.
   - Masukkan *Variable name*: `JWT_SECRET`
   - Masukkan *Value*: string acak yang panjang (misal: `mashall_plan_sec_key_92837498273498273`).
   - Masukkan *Variable name*: `MAX_UPLOAD_SIZE_MB`
   - Masukkan *Value*: `50`
7. Klik **Save**.
8. Lakukan redeploy atau deploy ulang satu kali agar binding berlaku efektif:
   ```bash
   npx wrangler pages deploy dist --project-name=mashall-plan
   ```

---

## 9. Inisialisasi Akun Admin Pertama di Produksi

1. Buka URL website produksi Anda: `https://mashall-plan.pages.dev/admin`
2. Klik opsi **"Inisialisasi Admin Baru jika database baru dibuat"**.
3. Buat username, email, dan password Anda.
4. Anda akan otomatis masuk ke dashboard admin untuk mulai mengunggah APK dan mempublikasikan aplikasi keuangan!

---

## 10. Pengaturan Domain (Opsional & Gratis)

- Secara *default*, website Anda aktif di subdomain resmi `https://mashall-plan.pages.dev` lengkap dengan sertifikat SSL otomatis gratis dari Cloudflare.
- **Jika nanti ingin memakai domain kustom (misal `mashallplan.id`):**
  1. Di dashboard Cloudflare Pages, buka tab **Custom Domains**.
  2. Klik **Set up a custom domain**.
  3. Masukkan nama domain Anda.
  4. Cloudflare akan mengatur routing DNS dan menerbitkan sertifikat HTTPS secara otomatis tanpa biaya tambahan dari Cloudflare.


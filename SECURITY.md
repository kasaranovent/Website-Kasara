# Dokumen Keamanan Sistem — Mashall Plan

Keamanan sistem dan perlindungan integritas file merupakan prioritas utama dalam perancangan platform **Mashall Plan**. Dokumen ini menguraikan seluruh lapisan pengamanan (*defense in depth*) yang diterapkan pada level frontend, backend Cloudflare Workers, database Cloudflare D1, dan penyimpanan Cloudflare R2.

---

## 1. Perlindungan Kredensial Administrator

- **Tidak Ada Penyimpanan Password Plaintext:** Kata sandi admin tidak pernah disimpan dalam bentuk teks mentah.
- **Algoritma PBKDF2 dengan Salt Acak:** Kata sandi di-hash menggunakan algoritma standar industri **PBKDF2 (Password-Based Key Derivation Function 2)** melalui Web Crypto API dengan:
  - Jumlah putaran iterasi: **100.000 iterasi**.
  - Salt kriptografis acak unik 16-byte heksadesimal (`crypto.getRandomValues`) untuk setiap akun administrator.
  - Hash function dasar: **HMAC-SHA-256**.
- **Autentikasi Berbasis Token HMAC-SHA256:**
  - Token sesi di-generate dengan tanda tangan kriptografi HMAC-SHA256 menggunakan rahasia `JWT_SECRET`.
  - Token memiliki masa kedaluwarsa (*expiration time*) selama 7 hari.
  - Setiap endpoint admin di bawah `/api/apps`, `/api/settings`, dan `/api/contact` dilindungi oleh middleware `requireAdmin` yang memvalidasi integritas tanda tangan dan masa berlaku token.

---

## 2. Pengamanan Unggah Berkas APK & Cloudflare R2

- **Penyimpanan Terisolasi (Zero Credential Leak):**
  Frontend **tidak pernah** memiliki akses langsung ke R2 Access Key, Secret Key, atau endpoint publik R2. Seluruh proses pembacaan dan penulisan berkas ditangani secara tertutup oleh Cloudflare Workers menggunakan *Cloudflare Bindings* internal (`env.APK_BUCKET`).
- **Validasi Ekstensi & Tipe MIME:** Hanya file biner berekstensi `.apk`, `.zip`, atau `.exe` yang diizinkan untuk diproses.
- **Validasi Header Magic Bytes Arsip Biner:**
  Sistem membaca 4 byte pertama file biner untuk memverifikasi bahwa berkas adalah arsip paket Android (ZIP) yang valid (`0x50 0x4B 0x03 0x04` / `PK\x03\x04`). Berkas teks atau script palsu yang diganti ekstensinya menjadi `.apk` akan ditolak seketika.
- **Sanitasi Nama Berkas (Path Traversal Prevention):**
  Karakter berbahaya seperti `../`, `..\\`, spasi, atau simbol khusus dibersihkan secara otomatis. Berkas disimpan dengan format kunci unik:
  `apks/{app_slug}/{version_id}_{safe_file_name}`
- **Batas Ukuran Berkas Terkonfigurasi:** Batas awal upload berkas adalah **50 MB** dan dapat dikonfigurasi secara dinamis melalui pengaturan admin tanpa mengubah kode program.

---

## 3. Integritas Data & Checksum SHA-256

- **Perhitungan SHA-256 Nyata:**
  Ketika file APK diunggah, Cloudflare Workers menghitung *hash* SHA-256 secara langsung dari *ArrayBuffer* biner menggunakan `crypto.subtle.digest('SHA-256', buffer)`.
- **Transparansi Checksum ke Pengguna:**
  Nilai heksadesimal SHA-256 dicatat di tabel `application_versions` dan ditampilkan secara terbuka pada halaman detail aplikasi bagi setiap pengunjung.
- **Panduan Verifikasi Lokal:**
  Pengunjung disediakan perintah baris perintah untuk memverifikasi kecocokan berkas setelah diunduh:
  - Windows: `certutil -hashfile <nama_file.apk> SHA256`
  - Linux / Mac: `sha256sum <nama_file.apk>`
- **Klaim Keamanan yang Jujur:**
  Platform Mashall Plan **tidak mengklaim** bahwa file telah 100% bebas dari segala jenis virus hanya karena lolos validasi upload. Checksum SHA-256 menjamin bahwa file yang diterima pengguna identik persis dengan file resmi yang disetujui oleh kurator pengelola tanpa ada intervensi di tengah transmisi data.

---

## 4. Pencegahan Serangan Web Umum (OWASP Top 10)

- **Pencegahan SQL Injection:** Seluruh query ke Cloudflare D1 menggunakan parameterized statements (`db.prepare(...).bind(...)`). Tidak ada interpolasi string langsung ke dalam perintah SQL.
- **Pencegahan Cross-Site Scripting (XSS):** Framework React secara otomatis melakukan *HTML entity escaping* pada seluruh rendering teks dinamis.
- **Security Headers:** Setiap respons API dari backend menyertakan header keamanan HTTP:
  - `X-Content-Type-Options: nosniff` (mencegah MIME type sniffing)
  - `X-Frame-Options: DENY` (mencegah serangan Clickjacking dalam iframe)
  - `Referrer-Policy: strict-origin-when-cross-origin` (melindungi privasi URL)
- **Konfirmasi Modal Tindakan Kritis:** Penghapusan aplikasi atau versi lama mewajibkan konfirmasi eksplisit dari admin untuk mencegah kehilangan data akibat ketidaksengajaan klik.


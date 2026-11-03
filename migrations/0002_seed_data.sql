-- Mashall Plan Seed Data
-- Migration 0002: Seed Data

-- Application Categories
INSERT OR IGNORE INTO application_categories (id, name, slug, description, sort_order) VALUES
('cat_pribadi', 'Keuangan Pribadi', 'pribadi', 'Aplikasi untuk pengelolaan anggaran, tabungan, dan arus kas harian personal.', 1),
('cat_umkm', 'UMKM', 'umkm', 'Aplikasi pencatatan kas, buku kas harian, stok, dan laba-rugi untuk usaha mikro dan kecil.', 2),
('cat_perusahaan', 'Usaha Menengah dan Perusahaan', 'perusahaan', 'Sistem akuntansi terintegrasi, laporan keuangan standar, neraca, dan arus kas.', 3),
('cat_yayasan', 'Yayasan dan Organisasi', 'yayasan', 'Pengelolaan dana sosial, transparansi donasi, laporan pertanggungjawaban program.', 4),
('cat_khusus', 'Kebutuhan Khusus', 'khusus', 'Konsultasi dan pengembangan aplikasi kustom sesuai kebutuhan unik.', 5);

-- Application Platforms
INSERT OR IGNORE INTO application_platforms (id, name, slug, description, sort_order) VALUES
('plat_android', 'Android Offline', 'android-offline', 'Aplikasi Android (.APK) berjalan mandiri tanpa koneksi internet.', 1),
('plat_desktop', 'Desktop Offline', 'desktop-offline', 'Aplikasi komputer (Windows/Mac) mandiri tanpa memerlukan internet.', 2),
('plat_web', 'Website', 'website', 'Aplikasi berbasis web modern yang dapat diakses langsung melalui peramban.', 3),
('plat_hybrid', 'Offline dan Online', 'offline-online', 'Aplikasi sinkronisasi hibrid yang dapat berjalan offline dan sync saat online.', 4);

-- Site Settings
INSERT OR IGNORE INTO site_settings (key, value, description) VALUES
('site_name', 'Mashall Plan', 'Nama platform aplikasi'),
('site_tagline', 'Katalog & Pusat Distribusi Aplikasi Keuangan Terpadu', 'Slogan utama website'),
('contact_email', 'kontak@mashallplan.id', 'Email resmi untuk korespondensi'),
('contact_phone', '+62 812-3456-7890', 'Nomor telepon/WhatsApp resmi'),
('contact_address', 'Indonesia', 'Alamat kantor/operasional'),
('max_upload_size_mb', '50', 'Batas maksimal ukuran upload APK dalam Megabyte');

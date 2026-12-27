import {
  User,
  Store,
  Building2,
  HeartHandshake,
  Wrench,
  ShoppingBag,
  Factory,
  Briefcase,
  Smartphone,
  Monitor,
  Globe,
  RefreshCw,
} from 'lucide-react';

export const USER_CATEGORIES = [
  {
    id: 'pribadi',
    title: 'Keuangan Pribadi',
    description: 'Catat uang masuk, pengeluaran harian, tabungan, dan anggaran rumah tangga dengan mudah.',
    icon: User,
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    directToStep4: true,
  },
  {
    id: 'umkm',
    title: 'UMKM / Usaha Kecil',
    description: 'Catat penjualan harian, stok barang, utang/bon pelanggan, dan hitung keuntungan usaha Anda.',
    icon: Store,
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    directToStep2: true,
  },
  {
    id: 'perusahaan',
    title: 'Usaha Menengah & Perusahaan',
    description: 'Pembukuan lengkap untuk usaha yang sudah besar atau punya banyak cabang, termasuk laporan keuangan dan pajak.',
    icon: Building2,
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    directToStep2: true,
  },
  {
    id: 'yayasan',
    title: 'Yayasan & Organisasi',
    description: 'Catat sumbangan/donasi, pengeluaran tiap kegiatan, dan buat laporan keuangan yang jelas untuk pengurus maupun donatur.',
    icon: HeartHandshake,
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    directToSpecialOrg: true,
  },
  {
    id: 'khusus',
    title: 'Kebutuhan Khusus',
    description: 'Untuk kebutuhan pengelolaan keuangan yang lebih spesifik, seperti anggaran proyek, perhitungan biaya produksi, pengelolaan sewa, atau sistem pembagian hasil.',
    icon: Wrench,
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    directToContact: true,
  },
] as const;

export const BUSINESS_TYPES = [
  {
    id: 'dagang',
    title: 'Usaha Dagang / Jualan',
    description: 'Jualan barang atau makanan langsung ke pembeli, seperti warung, toko, atau kedai kuliner.',
    icon: ShoppingBag,
    toStep3: true,
  },
  {
    id: 'manufaktur',
    title: 'Usaha Produksi / Pabrik',
    description: 'Mengolah bahan mentah menjadi barang jadi secara rutin, seperti pabrik roti, konveksi, atau bengkel produksi.',
    icon: Factory,
    toStep4: true,
  },
  {
    id: 'jasa',
    title: 'Usaha Jasa / Layanan',
    description: 'Menawarkan layanan, keahlian, atau perbaikan tanpa jualan stok barang, seperti servis, laundry, atau salon.',
    icon: Briefcase,
    toStep4: true,
  },
] as const;

export const TRADE_CLASSIFICATIONS = [
  {
    id: 'dagang_murni',
    title: 'Jual Barang Langsung (Dagang Murni)',
    description: 'Beli barang jadi dari pemasok, lalu langsung dijual kembali ke pembeli tanpa diolah lagi.',
    examples: ['Toko Kelontong / Warung Sembako', 'Minimarket', 'Toko Pakaian', 'Toko HP / Elektronik'],
  },
  {
    id: 'semi_manufaktur',
    title: 'Olah Sendiri & Jual Langsung (Kuliner / Produk Sendiri)',
    description: 'Beli bahan baku, dimasak atau dibuat sendiri, lalu langsung dijual ke pelanggan.',
    examples: ['Warung Makan & Nasi Goreng', 'Kedai Kopi / Minuman', 'Toko Kue / Bakery Rumahan', 'Kerajinan Tangan'],
  },
] as const;

export const ORGANIZATION_TYPES = [
  {
    id: 'sosial',
    title: 'Yayasan Sosial',
    description: 'Panti asuhan, santunan yatim, lembaga zakat/infak/sedekah, dan kegiatan bantuan sosial.',
  },
  {
    id: 'kemasyarakatan',
    title: 'Organisasi Kemasyarakatan',
    description: 'Komunitas warga, paguyuban, karang taruna, dan perkumpulan kemasyarakatan.',
  },
  {
    id: 'pendidikan',
    title: 'Organisasi Pendidikan',
    description: 'Sekolah swasta, pesantren, lembaga kursus, dan tempat pelatihan.',
  },
  {
    id: 'lainnya',
    title: 'Organisasi Lainnya',
    description: 'Klub hobi, komunitas profesi, pengurus masjid/rumah ibadah, atau kegiatan lingkungan.',
  },
] as const;

export const SPECIAL_NEED_TYPES = [
  {
    id: 'anggaran_proyek',
    title: 'Anggaran Proyek',
    description: 'Hitung rencana biaya, catatan pengeluaran, pembayaran bertahap, dan untung-rugi untuk setiap proyek.',
  },
  {
    id: 'biaya_produksi',
    title: 'Perhitungan Biaya Produksi',
    description: 'Hitung modal bahan baku, upah pekerja, dan biaya lainnya agar harga jual pas dan tidak rugi.',
  },
  {
    id: 'pengelolaan_sewa',
    title: 'Pengelolaan Sewa',
    description: 'Catat jadwal sewa tempat atau barang, tagihan bulanan, uang jaminan, dan pengingat jatuh tempo.',
  },
  {
    id: 'pembagian_hasil',
    title: 'Sistem Pembagian Hasil',
    description: 'Catat pembagian untung usaha, komisi rekanan, atau bagi hasil dengan pemilik modal secara jelas.',
  },
] as const;

export const PLATFORMS = [
  {
    id: 'android-offline',
    title: 'Aplikasi HP Android (Tanpa Internet)',
    description: 'Dipasang di HP Android dan tetap lancar dipakai walau tidak ada sinyal atau kuota internet. Data tersimpan aman di HP Anda.',
    icon: Smartphone,
    badgeColor: 'bg-emerald-100 text-emerald-800',
  },
  {
    id: 'desktop-offline',
    title: 'Aplikasi Komputer / Laptop (Tanpa Internet)',
    description: 'Dipasang di komputer atau laptop Windows/Mac. Cocok untuk meja kasir toko atau kantor tanpa perlu internet.',
    icon: Monitor,
    badgeColor: 'bg-blue-100 text-blue-800',
  },
  {
    id: 'website',
    title: 'Website (Buka lewat Browser)',
    description: 'Langsung dibuka lewat browser HP, tablet, atau laptop dari mana saja asalkan ada internet.',
    icon: Globe,
    badgeColor: 'bg-purple-100 text-purple-800',
  },
  {
    id: 'offline-online',
    title: 'Bisa Offline & Online',
    description: 'Tetap bisa dipakai mencatat saat tidak ada internet, dan data otomatis tersimpan online saat internet tersambung lagi.',
    icon: RefreshCw,
    badgeColor: 'bg-amber-100 text-amber-800',
  },
] as const;

export const ACCOUNTING_METHODS = [
  {
    id: 'cash_basis',
    title: 'Pencatatan Sederhana (Cash Basis)',
    badge: 'Paling Praktis',
    description:
      'Uang baru dicatat saat benar-benar diterima atau dibayarkan. Praktis, cepat, dan mudah dipahami tanpa perlu ilmu akuntansi.',
    exampleCase:
      'Contoh: Pelanggan bayar tunai / QRIS Rp50.000 hari ini → langsung dicatat sebagai pemasukan hari ini.',
    examples: [
      'Catat uang masuk & keluar setiap hari',
      'Cocok untuk warung, toko kecil & UMKM harian',
      'Langsung tahu sisa uang tunai atau saldo hari ini',
    ],
  },
  {
    id: 'accrual_basis',
    title: 'Pencatatan Akrual (Accrual Basis)',
    badge: 'Laporan Lengkap',
    description:
      'Transaksi langsung dicatat saat ada kesepakatan atau nota/tagihan, walau uangnya belum dibayar. Cocok jika sering ada tempo atau kredit.',
    exampleCase:
      'Contoh: Barang dikirim hari ini tapi dibayar bulan depan → tetap langsung tercatat sebagai piutang hari ini.',
    examples: [
      'Ada penjualan kredit / tempo & tagihan (bon)',
      'Cocok untuk usaha berkembang, perusahaan & yayasan',
      'Ingin laporan utang, piutang & keuntungan yang lebih rinci',
    ],
  },
] as const;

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
    description: 'Catatan pengeluaran, tabungan, anggaran rumah tangga, dan pemantauan arus kas harian personal.',
    icon: User,
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    directToStep4: true,
  },
  {
    id: 'umkm',
    title: 'UMKM',
    description: 'Pencatatan kasir, stok sederhana, piutang pelanggan, dan laba-rugi untuk usaha mikro dan kecil.',
    icon: Store,
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    directToStep2: true,
  },
  {
    id: 'perusahaan',
    title: 'Usaha Menengah & Perusahaan',
    description: 'Sistem akuntansi terpadu, neraca, laporan arus kas komprehensif, multi-cabang, dan perpajakan dasar.',
    icon: Building2,
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    directToStep2: true,
  },
  {
    id: 'yayasan',
    title: 'Yayasan & Organisasi',
    description: 'Manajemen transparansi donasi, laporan per program, audit sosial, serta dana terikat & bebas.',
    icon: HeartHandshake,
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    directToSpecialOrg: true,
  },
  {
    id: 'khusus',
    title: 'Kebutuhan Khusus',
    description: 'Konsultasi arsitektur keuangan kustom atau kebutuhan spesifik yang memerlukan penyesuaian khusus.',
    icon: Wrench,
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    directToContact: true,
  },
] as const;

export const BUSINESS_TYPES = [
  {
    id: 'dagang',
    title: 'Usaha Dagang',
    description: 'Membeli barang untuk dijual kembali tanpa merubah bentuk fisik secara signifikan.',
    icon: ShoppingBag,
    toStep3: true,
  },
  {
    id: 'manufaktur',
    title: 'Usaha Manufaktur',
    description: 'Mengolah bahan baku mentah menjadi barang jadi melalui proses produksi terjadwal.',
    icon: Factory,
    toStep4: true,
  },
  {
    id: 'jasa',
    title: 'Usaha Jasa',
    description: 'Menyediakan layanan keahlian, waktu, servis, atau keterampilan tanpa inventaris fisik utama.',
    icon: Briefcase,
    toStep4: true,
  },
] as const;

export const TRADE_CLASSIFICATIONS = [
  {
    id: 'dagang_murni',
    title: 'Usaha Dagang Murni',
    description: 'Contoh: Toko kelontong, minimarket, toko pakaian, toko kelontong elektronik, dan retail umum.',
    examples: ['Toko Kelontong', 'Minimarket Retail', 'Toko Pakaian', 'Toko Komputer / HP'],
  },
  {
    id: 'semi_manufaktur',
    title: 'Usaha Semi-Manufaktur & Dagang',
    description: 'Usaha yang memproduksi makanan/produk sendiri lalu langsung menjualnya ke konsumen.',
    examples: ['Penjual Nasi Goreng & Kuliner', 'Kedai Kopi / Roastery', 'Bakery Rumahan', 'Kerajinan Tangan'],
  },
] as const;

export const ORGANIZATION_TYPES = [
  {
    id: 'sosial',
    title: 'Yayasan Sosial',
    description: 'Lembaga santunan yatim, panti asuhan, lembaga zakat/infaq/shadaqah, dan bantuan kemanusiaan.',
  },
  {
    id: 'kemasyarakatan',
    title: 'Organisasi Kemasyarakatan (Ormas)',
    description: 'Komunitas warga, perkumpulan peguyuban, yayasan nirlaba kemasyarakatan, dan kepemudaan.',
  },
  {
    id: 'pendidikan',
    title: 'Organisasi Pendidikan',
    description: 'Yayasan sekolah swasta, pesantren, lembaga bimbingan belajar non-profit, dan pusat pelatihan.',
  },
  {
    id: 'lainnya',
    title: 'Organisasi Lainnya',
    description: 'Klub minat khusus, asosiasi profesi, yayasan lingkungan hidup, dan lembaga keagamaan.',
  },
] as const;

export const PLATFORMS = [
  {
    id: 'android-offline',
    title: 'Android Offline (.APK)',
    description: 'Aplikasi Android yang dapat dioperasikan penuh tanpa membutuhkan koneksi internet. Database tersimpan di perangkat.',
    icon: Smartphone,
    badgeColor: 'bg-emerald-100 text-emerald-800',
  },
  {
    id: 'desktop-offline',
    title: 'Desktop Offline',
    description: 'Aplikasi mandiri untuk PC Windows/Mac. Cocok untuk kasir statis atau kantor tanpa ketergantungan internet.',
    icon: Monitor,
    badgeColor: 'bg-blue-100 text-blue-800',
  },
  {
    id: 'website',
    title: 'Website (Cloud)',
    description: 'Aplikasi web modern yang dapat dibuka dari browser laptop, tablet, atau HP dari mana saja.',
    icon: Globe,
    badgeColor: 'bg-purple-100 text-purple-800',
  },
  {
    id: 'offline-online',
    title: 'Offline & Online (Hybrid Sync)',
    description: 'Dapat mencatat transaksi saat offline dan secara cerdas melakukan sinkronisasi otomatis ketika tersambung ke jaringan.',
    icon: RefreshCw,
    badgeColor: 'bg-amber-100 text-amber-800',
  },
] as const;

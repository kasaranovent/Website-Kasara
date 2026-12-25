import {
  AppDownloader,
  Application,
  ApplicationVersion,
  ContactMessage,
  DashboardStats,
  SiteSettings,
} from '../types';

const TOKEN_KEY = 'mp_admin_token';
const USER_KEY = 'mp_admin_user';
const LOCAL_ADMIN_CREDS_KEY = 'kasara_local_admin_creds';
const LOCAL_DOWNLOADS_DB_KEY = 'kasara_local_downloads_db';
const LOCAL_DOWNLOADERS_KEY = 'kasara_local_downloaders';
const LAST_DOWNLOADER_KEY = 'kasara_last_downloader';
const LOCAL_CONTACT_MESSAGES_KEY = 'kasara_local_contact_messages';
const LOCAL_SETTINGS_KEY = 'kasara_local_settings';

const loadLocalDownloaders = (): AppDownloader[] => {
  try {
    const raw = localStorage.getItem(LOCAL_DOWNLOADERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [];
};

export const getLastDownloaderProfile = (): {
  full_name: string;
  whatsapp: string;
  city: string;
  email: string;
} | null => {
  try {
    const raw = localStorage.getItem(LAST_DOWNLOADER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const saveLastDownloaderProfile = (profile: {
  full_name: string;
  whatsapp: string;
  city: string;
  email: string;
}) => {
  try {
    localStorage.setItem(LAST_DOWNLOADER_KEY, JSON.stringify(profile));
  } catch { /* ignore */ }
};

const loadLocalDownloads = (): Array<{ app_slug: string }> => {
  try {
    const raw = localStorage.getItem(LOCAL_DOWNLOADS_DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [];
};

const loadLocalContactMessages = (): ContactMessage[] => {
  try {
    const raw = localStorage.getItem(LOCAL_CONTACT_MESSAGES_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [];
};

const saveLocalContactMessages = (msgs: ContactMessage[]) => {
  try {
    localStorage.setItem(LOCAL_CONTACT_MESSAGES_KEY, JSON.stringify(msgs));
  } catch { /* ignore */ }
};

const DEFAULT_FIXED_SETTINGS: SiteSettings = {
  site_name: 'Kasara',
  site_tagline: 'Arah Tepat untuk Kemandirian Keuangan Anda',
  contact_email: 'kasara.novent@gmail.com',
  contact_phone: '082311526160',
  contact_address: 'Indonesia',
  max_upload_size_mb: '50',
};

const loadLocalSettings = (): SiteSettings => {
  try {
    const raw = localStorage.getItem(LOCAL_SETTINGS_KEY);
    if (raw) return { ...DEFAULT_FIXED_SETTINGS, ...JSON.parse(raw), site_name: 'Kasara' };
  } catch { /* ignore */ }
  return { ...DEFAULT_FIXED_SETTINGS };
};

const getLocalAdminCreds = () => {
  try {
    const raw = localStorage.getItem(LOCAL_ADMIN_CREDS_KEY);
    if (raw) return JSON.parse(raw) as { username: string; email: string; password: string };
  } catch {
    // ignore parse error
  }
  return { username: 'admin', email: 'admin@kasara.id', password: 'admin123' };
};

const isLocalPreviewEnvironment = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );
};

const shouldUseLocalFallback = (err: any): boolean => {
  if (!isLocalPreviewEnvironment()) return false;
  const msg = String(err?.message || '');
  return msg === 'BACKEND_UNAVAILABLE' || msg.includes('Failed to fetch');
};

export const clearStoredAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};
export const getStoredToken = (): string | null => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token === 'demo-jwt-token-kasara' && !isLocalPreviewEnvironment()) {
    clearStoredAuth();
    return null;
  }
  return token;
};
export const setStoredAuth = (token: string, user: any) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};
export const getStoredUser = () => {
  const u = localStorage.getItem(USER_KEY);
  return u ? JSON.parse(u) : null;
};

// Initial Demo Seed Apps for local development / testing fallback
const DEMO_APPS: Application[] = [
  {
    id: 'app_retail_01',
    name: 'Kasara Kasir Retail & Kelontong',
    slug: 'kasara-kasir-retail',
    short_description: 'Aplikasi kasir kas offline untuk toko kelontong, minimarket, toko pakaian, dan penjualan eceran.',
    full_description: 'Kasara Kasir Retail dirancang khusus untuk pemilik usaha dagang murni seperti warung kelontong, toko busana, toko ATK, dan minimarket retail. Bekerja 100% secara offline tanpa perlu kuota internet. Dilengkapi dengan cetak struk bluetooth, pemindai barcode kamera, manajemen stok barang, piutang pelanggan, dan laporan laba rugi otomatis per hari.',
    icon_url: '',
    category_id: 'cat_umkm',
    category_slug: 'umkm',
    category_name: 'UMKM',
    business_type: 'dagang',
    business_classification: 'dagang_murni',
    platform_id: 'plat_android',
    platform_slug: 'android-offline',
    platform_name: 'Android Offline',
    is_offline: 1,
    is_online: 0,
    system_requirements: 'Android 6.0 (Marshmallow) ke atas, RAM minimal 1 GB, Penyimpanan kosong 50 MB.',
    status: 'published',
    featured: 1,
    sort_order: 1,
    created_at: '2026-11-01 10:00:00',
    updated_at: '2026-11-01 10:00:00',
    latest_version: {
      id: 'ver_retail_1',
      application_id: 'app_retail_01',
      version_number: '1.2.0',
      file_name: 'kasara-retail-v1.2.0.apk',
      file_key: 'apks/kasara-kasir-retail/ver_retail_1.apk',
      file_size: 14200000,
      sha256_hash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
      download_url: '/api/download/kasara-kasir-retail/ver_retail_1',
      release_notes: 'Peningkatan kecepatan pemindaian barcode & laporan ekspor PDF.',
      is_latest: 1,
      is_active: 1,
      created_at: '2026-11-01 10:00:00',
    },
    versions: [],
    download_count: 0,
  },
  {
    id: 'app_kuliner_02',
    name: 'Kasara Kuliner & Semi-Manufaktur',
    slug: 'kasara-kuliner-manufaktur',
    short_description: 'Sistem pencatatan produksi dan kasir untuk penjual nasi goreng, cafe kuliner, warung makan, dan bakery.',
    full_description: 'Dirancang bagi usahawan yang memproduksi makanan/minuman sendiri sekaligus menjualnya langsung ke konsumen. Fitur mencakup kartu resep (Bill of Materials), kalkulasi HPP porsi otomatis, pelacak bahan baku habis, kasir pesanan meja / takeaway, dan rekonsiliasi kas harian.',
    icon_url: '',
    category_id: 'cat_umkm',
    category_slug: 'umkm',
    category_name: 'UMKM',
    business_type: 'dagang',
    business_classification: 'semi_manufaktur',
    platform_id: 'plat_android',
    platform_slug: 'android-offline',
    platform_name: 'Android Offline',
    is_offline: 1,
    is_online: 0,
    system_requirements: 'Android 7.0 (Nougat) ke atas, Layar sentuh responsif.',
    status: 'published',
    featured: 1,
    sort_order: 2,
    created_at: '2026-11-02 11:00:00',
    updated_at: '2026-11-02 11:00:00',
    latest_version: {
      id: 'ver_kuliner_1',
      application_id: 'app_kuliner_02',
      version_number: '1.0.4',
      file_name: 'kasara-kuliner-v1.0.4.apk',
      file_key: 'apks/kasara-kuliner-manufaktur/ver_kuliner_1.apk',
      file_size: 16800000,
      sha256_hash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
      download_url: '/api/download/kasara-kuliner-manufaktur/ver_kuliner_1',
      release_notes: 'Rilis perdana modul kalkulator HPP bahan resep masakan.',
      is_latest: 1,
      is_active: 1,
      created_at: '2026-11-02 11:00:00',
    },
    versions: [],
    download_count: 0,
  },
  {
    id: 'app_pribadi_03',
    name: 'Kasara Personal Finance Pocket',
    slug: 'kasara-personal-pocket',
    short_description: 'Buku kas pribadi, pelacak anggaran amplop digital, pencatatan utang-piutang harian, dan tabungan impian.',
    full_description: 'Aplikasi pembukuan keuangan pribadi yang ringan, privat, dan bebas iklan. Seluruh data keuangan tersimpan aman di memori perangkat pengguna tanpa dikirim ke server pihak ketiga. Menyediakan visualisasi arus kas bulanan, pengingat tagihan berkala, dan evaluasi pengeluaran bocor halus.',
    icon_url: '',
    category_id: 'cat_pribadi',
    category_slug: 'pribadi',
    category_name: 'Keuangan Pribadi',
    business_type: null,
    business_classification: null,
    platform_id: 'plat_android',
    platform_slug: 'android-offline',
    platform_name: 'Android Offline',
    is_offline: 1,
    is_online: 0,
    system_requirements: 'Android 5.0+, Ringan dan hemat baterai.',
    status: 'published',
    featured: 1,
    sort_order: 3,
    created_at: '2026-11-02 14:00:00',
    updated_at: '2026-11-02 14:00:00',
    latest_version: {
      id: 'ver_pribadi_1',
      application_id: 'app_pribadi_03',
      version_number: '2.1.0',
      file_name: 'kasara-personal-v2.1.0.apk',
      file_key: 'apks/kasara-personal-pocket/ver_pribadi_1.apk',
      file_size: 9400000,
      sha256_hash: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
      download_url: '/api/download/kasara-personal-pocket/ver_pribadi_1',
      release_notes: 'Penyegaran antarmuka dan penambahan fitur backup file JSON.',
      is_latest: 1,
      is_active: 1,
      created_at: '2026-11-02 14:00:00',
    },
    versions: [],
    download_count: 0,
  },
  {
    id: 'app_yayasan_04',
    name: 'Kasara Yayasan & Amanah Sosial',
    slug: 'kasara-yayasan-sosial',
    short_description: 'Sistem tata kelola kas yayasan, transparansi donasi program, laporan pertanggungjawaban (LPJ), dan audit kas.',
    full_description: 'Dirancang untuk memfasilitasi transparansi dan akuntabilitas lembaga nirlaba, panti asuhan, lembaga donasi keagamaan, dan yayasan sosial. Memisahkan buku kas dana terikat vs dana tidak terikat secara otomatis, serta mencetak laporan pertanggungjawaban program dalam hitungan detik.',
    icon_url: '',
    category_id: 'cat_yayasan',
    category_slug: 'yayasan',
    category_name: 'Yayasan & Organisasi',
    business_type: null,
    business_classification: null,
    organization_type: 'sosial',
    platform_id: 'plat_android',
    platform_slug: 'android-offline',
    platform_name: 'Android Offline',
    is_offline: 1,
    is_online: 0,
    system_requirements: 'Android 7.0+, Kompatibel dengan tablet untuk pengurus yayasan.',
    status: 'published',
    featured: 0,
    sort_order: 4,
    created_at: '2026-11-02 16:00:00',
    updated_at: '2026-11-02 16:00:00',
    latest_version: {
      id: 'ver_yayasan_1',
      application_id: 'app_yayasan_04',
      version_number: '1.1.2',
      file_name: 'kasara-yayasan-v1.1.2.apk',
      file_key: 'apks/kasara-yayasan-sosial/ver_yayasan_1.apk',
      file_size: 18200000,
      sha256_hash: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
      download_url: '/api/download/kasara-yayasan-sosial/ver_yayasan_1',
      release_notes: 'Penambahan format rekap donatur rutin dan nomor kuitansi digital.',
      is_latest: 1,
      is_active: 1,
      created_at: '2026-11-02 16:00:00',
    },
    versions: [],
    download_count: 0,
  },
  {
    id: 'app_manufaktur_05',
    name: 'Kasara Factory & Batch ERP',
    slug: 'kasara-factory-erp',
    short_description: 'Aplikasi desktop akuntansi manufaktur, alur bahan baku, pencatatan WIP, dan kalkulasi biaya overhead pabrik.',
    full_description: 'Solusi desktop offline untuk pabrikasi skala kecil dan menengah yang membutuhkan pencatatan bertahap mulai dari pembelian bahan mentah, Work in Progress (WIP), hingga produk jadi siap distribusi. Bekerja tanpa ketergantungan internet untuk workstation produksi.',
    icon_url: '',
    category_id: 'cat_umkm',
    category_slug: 'umkm',
    category_name: 'UMKM',
    business_type: 'manufaktur',
    business_classification: null,
    platform_id: 'plat_desktop',
    platform_slug: 'desktop-offline',
    platform_name: 'Desktop Offline',
    is_offline: 1,
    is_online: 0,
    system_requirements: 'Windows 10/11 64-bit, RAM 4GB, Resolusi layar 1366x768.',
    status: 'published',
    featured: 0,
    sort_order: 5,
    created_at: '2026-11-03 09:00:00',
    updated_at: '2026-11-03 09:00:00',
    latest_version: {
      id: 'ver_manufaktur_1',
      application_id: 'app_manufaktur_05',
      version_number: '1.0.0',
      file_name: 'kasara-factory-setup.exe',
      file_key: 'apks/kasara-factory-erp/ver_manufaktur_1.exe',
      file_size: 42500000,
      sha256_hash: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
      download_url: '/api/download/kasara-factory-erp/ver_manufaktur_1',
      release_notes: 'Rilis versi pertama installer desktop Windows.',
      is_latest: 1,
      is_active: 1,
      created_at: '2026-11-03 09:00:00',
    },
    versions: [],
    download_count: 0,
  },
  {
    id: 'app_jasa_06',
    name: 'Kasara Jasa & Invoice Cloud',
    slug: 'kasara-jasa-cloud',
    short_description: 'Aplikasi website pencatatan proyek jasa, tagihan invoice profesional, pembayaran termin, dan laporan laba per klien.',
    full_description: 'Aplikasi web modern untuk agensi, konsultan, pekerja lepas, teknisi bengkel/servis, dan penyedia jasa profesional. Memungkinkan pengiriman invoice otomatis, pemantauan piutang jatuh tempo, dan pencatatan biaya operasional per pekerjaan jasa.',
    icon_url: '',
    category_id: 'cat_umkm',
    category_slug: 'umkm',
    category_name: 'UMKM',
    business_type: 'jasa',
    business_classification: null,
    platform_id: 'plat_web',
    platform_slug: 'website',
    platform_name: 'Website',
    is_offline: 0,
    is_online: 1,
    system_requirements: 'Peramban web modern (Google Chrome, Firefox, Safari, Edge).',
    status: 'published',
    featured: 0,
    sort_order: 6,
    created_at: '2026-11-03 10:00:00',
    updated_at: '2026-11-03 10:00:00',
    latest_version: {
      id: 'ver_jasa_1',
      application_id: 'app_jasa_06',
      version_number: '3.0.0',
      file_name: 'web-access',
      file_key: 'web',
      file_size: 0,
      sha256_hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      download_url: 'https://jasa.kasara.id',
      release_notes: 'Versi cloud web app terbaru.',
      is_latest: 1,
      is_active: 1,
      created_at: '2026-11-03 10:00:00',
    },
    versions: [],
    download_count: 0,
  },
];

// In-Memory store for offline fallback / demo admin operations
let localAppsState: Application[] = [...DEMO_APPS];

export const api = {
  // Generic fetch wrapper
  async fetchWithAuth(url: string, options: RequestInit = {}): Promise<any> {
    const token = getStoredToken();
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const res = await fetch(url, { ...options, headers });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('BACKEND_UNAVAILABLE');
      }
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || `Request failed with status ${res.status}`);
      }
      return data;
    } catch (err: any) {
      // If network fails (e.g. running purely Vite without backend proxy), fall back cleanly
      throw err;
    }
  },

  // Auth
  async login(username: string, password: string): Promise<any> {
    try {
      return await this.fetchWithAuth('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) {
        throw new Error(err?.message && err.message !== 'BACKEND_UNAVAILABLE' ? err.message : 'Username atau kata sandi salah.');
      }
      // Local fallback strictly for Vite dev preview without backend
      const creds = getLocalAdminCreds();
      const input = username.trim();
      const matchIdentity = input === creds.username || input.toLowerCase() === creds.email.toLowerCase();
      if (matchIdentity && password === creds.password) {
        const mockUser = { id: 'adm_demo', username: creds.username, email: creds.email, role: 'superadmin' };
        const mockToken = 'demo-jwt-token-kasara';
        setStoredAuth(mockToken, mockUser);
        return { token: mockToken, user: mockUser };
      }
      throw new Error('Username atau kata sandi salah.');
    }
  },

  async updateAdminCredentials(payload: {
    current_password: string;
    new_username: string;
    new_email?: string;
    new_password?: string;
  }): Promise<{ message: string; token: string; user: any }> {
    try {
      const data = await this.fetchWithAuth('/api/auth/credentials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (data.token && data.user) {
        setStoredAuth(data.token, data.user);
      }
      return data;
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) {
        throw err;
      }
      // Local preview fallback
      const creds = getLocalAdminCreds();
      if (payload.current_password !== creds.password) {
        throw new Error('Kata sandi saat ini tidak sesuai.');
      }
      const nextUsername = payload.new_username.trim();
      if (nextUsername.length < 3) {
        throw new Error('Username minimal 3 karakter.');
      }
      if (payload.new_password && payload.new_password.length < 8) {
        throw new Error('Kata sandi baru minimal 8 karakter.');
      }

      const updatedCreds = {
        username: nextUsername,
        email: payload.new_email?.trim().toLowerCase() || creds.email,
        password: payload.new_password && payload.new_password.length > 0 ? payload.new_password : creds.password,
      };
      localStorage.setItem(LOCAL_ADMIN_CREDS_KEY, JSON.stringify(updatedCreds));

      const updatedUser = {
        id: 'adm_demo',
        username: updatedCreds.username,
        email: updatedCreds.email,
        role: 'superadmin',
      };
      const mockToken = 'demo-jwt-token-kasara';
      setStoredAuth(mockToken, updatedUser);

      return {
        message: 'Username dan kata sandi admin berhasil diperbarui!',
        token: mockToken,
        user: updatedUser,
      };
    }
  },

  async initAdmin(data: { username: string; email: string; password: string }): Promise<any> {
    return await this.fetchWithAuth('/api/auth/init-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  async getMe(): Promise<any> {
    try {
      return await this.fetchWithAuth('/api/auth/me');
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      const u = getStoredUser();
      if (u) return { user: u };
      throw new Error('Not authenticated');
    }
  },

  // Applications
  async getApplications(params: {
    category?: string;
    platform?: string;
    business_type?: string;
    business_classification?: string;
    organization_type?: string;
    special_need?: string;
    accounting_method?: string;
    status?: string;
    search?: string;
  } = {}): Promise<Application[]> {
    const searchParams = new URLSearchParams();
    if (params.category) searchParams.set('category', params.category);
    if (params.platform) searchParams.set('platform', params.platform);
    if (params.business_type) searchParams.set('business_type', params.business_type);
    if (params.business_classification) searchParams.set('business_classification', params.business_classification);
    if (params.organization_type) searchParams.set('organization_type', params.organization_type);
    if (params.special_need) searchParams.set('special_need', params.special_need);
    if (params.accounting_method) searchParams.set('accounting_method', params.accounting_method);
    if (params.status) searchParams.set('status', params.status);
    if (params.search) searchParams.set('search', params.search);

    try {
      const data = await this.fetchWithAuth(`/api/apps?${searchParams.toString()}`);
      return data.applications;
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      // Filter from local store and attach real recorded download counts
      const localDownloads = loadLocalDownloads();
      return localAppsState
        .filter((app) => {
          if (params.status && params.status !== 'all' && app.status !== params.status) return false;
          if (!params.status && app.status !== 'published') return false;
          if (params.category && app.category_slug !== params.category && app.category_id !== params.category) return false;
          if (params.platform && app.platform_slug !== params.platform && app.platform_id !== params.platform) return false;
          if (params.business_type && app.business_type !== params.business_type) return false;
          if (params.business_classification && app.business_classification !== params.business_classification) return false;
          if (params.organization_type && app.organization_type !== params.organization_type) return false;
          if (params.special_need && app.special_need !== params.special_need) return false;
          if (
            params.accounting_method &&
            params.accounting_method !== 'both' &&
            app.accounting_method &&
            app.accounting_method !== 'both' &&
            app.accounting_method !== params.accounting_method
          ) {
            return false;
          }
          if (params.search) {
            const q = params.search.toLowerCase();
            const matchName = app.name.toLowerCase().includes(q);
            const matchDesc = app.short_description.toLowerCase().includes(q);
            if (!matchName && !matchDesc) return false;
          }
          return true;
        })
        .map((app) => ({
          ...app,
          download_count: localDownloads.filter((d) => d.app_slug === app.slug).length,
        }));
    }
  },

  async getApplicationBySlug(slug: string): Promise<Application> {
    try {
      const data = await this.fetchWithAuth(`/api/apps/${slug}`);
      return data.application;
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      const app = localAppsState.find(a => a.slug === slug || a.id === slug);
      if (!app) throw new Error('Aplikasi tidak ditemukan');
      return app;
    }
  },

  async createApplication(appData: Partial<Application>): Promise<any> {
    try {
      return await this.fetchWithAuth('/api/apps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appData),
      });
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      // Local fallback create
      const newApp: Application = {
        id: `app_${Date.now()}`,
        name: appData.name || 'Aplikasi Baru',
        slug: appData.slug || `app-${Date.now()}`,
        short_description: appData.short_description || '',
        full_description: appData.full_description || '',
        category_id: appData.category_id || 'cat_umkm',
        platform_id: appData.platform_id || 'plat_android',
        is_offline: appData.is_offline ?? 1,
        is_online: appData.is_online ?? 0,
        status: appData.status || 'draft',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        business_type: appData.business_type,
        business_classification: appData.business_classification,
        organization_type: appData.organization_type,
        system_requirements: appData.system_requirements,
        featured: appData.featured ? 1 : 0,
        sort_order: appData.sort_order || 0,
      };
      localAppsState.unshift(newApp);
      return { message: 'Aplikasi berhasil dibuat (mode lokal)', id: newApp.id };
    }
  },

  async updateApplication(id: string, appData: Partial<Application>): Promise<any> {
    try {
      return await this.fetchWithAuth(`/api/apps/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appData),
      });
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      const idx = localAppsState.findIndex(a => a.id === id);
      if (idx !== -1) {
        localAppsState[idx] = { ...localAppsState[idx], ...appData, updated_at: new Date().toISOString() };
      }
      return { message: 'Aplikasi berhasil diperbarui (mode lokal)' };
    }
  },

  async deleteApplication(id: string): Promise<any> {
    try {
      return await this.fetchWithAuth(`/api/apps/${id}`, {
        method: 'DELETE',
      });
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      localAppsState = localAppsState.filter(a => a.id !== id);
      return { message: 'Aplikasi berhasil dihapus' };
    }
  },

  // Upload APK & Version Management
  async uploadApkVersion(appId: string, formData: FormData): Promise<any> {
    const token = getStoredToken();
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      const res = await fetch(`/api/apps/${appId}/versions`, {
        method: 'POST',
        headers,
        body: formData,
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('BACKEND_UNAVAILABLE');
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload gagal');
      return data;
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) {
        throw err;
      }
      // Local calculation fallback if testing in Vite dev environment
      const file = formData.get('file') as File;
      const versionNumber = (formData.get('version_number') as string) || '1.0.0';
      const releaseNotes = (formData.get('release_notes') as string) || '';

      if (!file) throw new Error('File APK tidak ditemukan.');

      // Calculate real SHA-256 in browser
      const buffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const sha256Hex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      const newVersion: ApplicationVersion = {
        id: `ver_${Date.now()}`,
        application_id: appId,
        version_number: versionNumber,
        file_name: file.name,
        file_key: `local/${file.name}`,
        file_size: file.size,
        sha256_hash: sha256Hex,
        download_url: '#',
        release_notes: releaseNotes,
        is_latest: 1,
        is_active: 1,
        created_at: new Date().toISOString(),
      };

      const targetApp = localAppsState.find(a => a.id === appId);
      if (targetApp) {
        targetApp.latest_version = newVersion;
        if (!targetApp.versions) targetApp.versions = [];
        targetApp.versions.unshift(newVersion);
      }

      return {
        message: 'File APK berhasil divalidasi dan SHA-256 dihitung.',
        version: newVersion,
      };
    }
  },

  async addWebLinkVersion(
    appId: string,
    payload: { external_url: string; version_number: string; release_notes: string; is_latest: boolean }
  ): Promise<any> {
    try {
      return await this.fetchWithAuth(`/api/apps/${appId}/versions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) {
        throw err;
      }
      const newVersion: ApplicationVersion = {
        id: `ver_${Date.now()}`,
        application_id: appId,
        version_number: payload.version_number || '1.0.0',
        file_name: 'web-access',
        file_key: 'web',
        file_size: 0,
        sha256_hash: '',
        download_url: payload.external_url.trim(),
        release_notes: payload.release_notes || 'Tautan aplikasi web.',
        is_latest: payload.is_latest ? 1 : 0,
        is_active: 1,
        created_at: new Date().toISOString(),
      };

      const targetApp = localAppsState.find(a => a.id === appId);
      if (targetApp) {
        if (payload.is_latest || !targetApp.latest_version) {
          targetApp.latest_version = newVersion;
        }
        if (!targetApp.versions) targetApp.versions = [];
        targetApp.versions.unshift(newVersion);
      }

      return {
        message: 'Link website aplikasi berhasil disimpan.',
        version: newVersion,
      };
    }
  },

  // Contact
  async sendContact(data: { name: string; email: string; subject: string; message: string }): Promise<any> {
    try {
      return await this.fetchWithAuth('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      const msgs = loadLocalContactMessages();
      msgs.unshift({
        id: `msg_${Date.now()}`,
        name: data.name.trim(),
        email: data.email.trim(),
        subject: data.subject.trim(),
        message: data.message.trim(),
        status: 'unread',
        created_at: new Date().toISOString(),
      });
      saveLocalContactMessages(msgs);
      return { message: 'Pesan Anda telah berhasil dikirim ke sistem Kasara.' };
    }
  },

  async getContactMessages(): Promise<ContactMessage[]> {
    try {
      const data = await this.fetchWithAuth('/api/contact');
      return data.messages;
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      return loadLocalContactMessages();
    }
  },

  async updateContactMessageStatus(id: string, status: 'unread' | 'read' | 'replied'): Promise<void> {
    try {
      await this.fetchWithAuth(`/api/contact/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      const msgs = loadLocalContactMessages().map((m) => (m.id === id ? { ...m, status } : m));
      saveLocalContactMessages(msgs);
    }
  },

  // Settings & Dashboard
  async getSettings(): Promise<SiteSettings> {
    try {
      const data = await this.fetchWithAuth('/api/settings');
      return { ...DEFAULT_FIXED_SETTINGS, ...data.settings };
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      return loadLocalSettings();
    }
  },

  async saveSettings(settings: SiteSettings): Promise<{ message: string }> {
    const fixedSettings: SiteSettings = { ...settings, site_name: 'Kasara' };
    try {
      await this.fetchWithAuth('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fixedSettings),
      });
      return { message: 'Pengaturan kontak berhasil disimpan!' };
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(fixedSettings));
      return { message: 'Pengaturan kontak berhasil disimpan!' };
    }
  },

  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const data = await this.fetchWithAuth('/api/admin/stats');
      return data.stats;
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      const total = localAppsState.length;
      const published = localAppsState.filter(a => a.status === 'published').length;
      const msgs = loadLocalContactMessages();
      const localDownloads = loadLocalDownloads();
      return {
        totalApps: total,
        publishedApps: published,
        draftApps: total - published,
        totalVersions: localAppsState.reduce((sum, a) => sum + (a.versions?.length || (a.latest_version ? 1 : 0)), 0),
        totalStorageBytes: 98500000,
        totalDownloads: localDownloads.length,
        unreadMessages: msgs.filter(m => m.status === 'unread').length,
      };
    }
  },

  recordLocalDownload(appSlug: string, appName: string, versionNumber: string) {
    try {
      const raw = localStorage.getItem(LOCAL_DOWNLOADS_DB_KEY);
      const logs: any[] = raw ? JSON.parse(raw) : [];
      logs.unshift({
        id: `dl_${Date.now()}`,
        app_slug: appSlug,
        app_name: appName,
        version_number: versionNumber,
        downloaded_at: new Date().toISOString(),
      });
      localStorage.setItem(LOCAL_DOWNLOADS_DB_KEY, JSON.stringify(logs));
    } catch {
      // ignore storage errors
    }
  },

  // --- APP DOWNLOADERS (NAMA, WA, KOTA, GMAIL) ---
  async submitDownloader(payload: {
    full_name: string;
    whatsapp: string;
    city: string;
    email: string;
    app_slug: string;
    app_name: string;
    version_number?: string;
  }): Promise<{ id: string; message: string }> {
    saveLastDownloaderProfile({
      full_name: payload.full_name.trim(),
      whatsapp: payload.whatsapp.trim(),
      city: payload.city.trim(),
      email: payload.email.trim().toLowerCase(),
    });
    try {
      const res = await fetch('/api/downloaders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) throw new Error('BACKEND_UNAVAILABLE');
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Gagal menyimpan data.');
      return data;
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) {
        throw err;
      }
      const list = loadLocalDownloaders();
      const entry: AppDownloader = {
        id: `dlr_${Date.now()}`,
        full_name: payload.full_name.trim(),
        whatsapp: payload.whatsapp.trim(),
        city: payload.city.trim(),
        email: payload.email.trim().toLowerCase(),
        app_slug: payload.app_slug,
        app_name: payload.app_name,
        version_number: payload.version_number || '',
        downloaded_at: new Date().toISOString(),
      };
      list.unshift(entry);
      localStorage.setItem(LOCAL_DOWNLOADERS_KEY, JSON.stringify(list));
      return { id: entry.id, message: 'Data berhasil disimpan.' };
    }
  },

  async getAdminDownloaders(): Promise<AppDownloader[]> {
    try {
      const data = await this.fetchWithAuth('/api/admin/downloaders');
      return data.downloaders || [];
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      return loadLocalDownloaders();
    }
  },

  async deleteDownloader(id: string): Promise<void> {
    try {
      await this.fetchWithAuth(`/api/admin/downloaders/${id}`, { method: 'DELETE' });
    } catch (err: any) {
      if (!shouldUseLocalFallback(err)) throw err;
      const list = loadLocalDownloaders().filter((d) => d.id !== id);
      localStorage.setItem(LOCAL_DOWNLOADERS_KEY, JSON.stringify(list));
    }
  },
};


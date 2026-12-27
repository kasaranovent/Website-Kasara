export type UserCategory = 'pribadi' | 'umkm' | 'perusahaan' | 'yayasan' | 'khusus';

export type BusinessType = 'dagang' | 'manufaktur' | 'jasa';

export type BusinessClassification = 'dagang_murni' | 'semi_manufaktur';

export type OrganizationType = 'sosial' | 'kemasyarakatan' | 'pendidikan' | 'lainnya';

export type SpecialNeedType = 'anggaran_proyek' | 'biaya_produksi' | 'pengelolaan_sewa' | 'pembagian_hasil';

export type PlatformType = 'android-offline' | 'desktop-offline' | 'website' | 'offline-online';

export type AccountingMethod = 'cash_basis' | 'accrual_basis';

export type AppStatus = 'draft' | 'published';

export interface ApplicationCategory {
  id: string;
  name: string;
  slug: UserCategory;
  description: string;
  sort_order: number;
}

export interface ApplicationPlatform {
  id: string;
  name: string;
  slug: PlatformType;
  description: string;
  sort_order: number;
}

export interface ApplicationVersion {
  id: string;
  application_id: string;
  version_number: string;
  file_name: string;
  file_key: string;
  file_size: number; // bytes
  sha256_hash: string;
  download_url?: string;
  release_notes?: string;
  is_latest: boolean | number;
  is_active: boolean | number;
  created_at: string;
}

export interface Application {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  name_en?: string | null;
  short_description_en?: string | null;
  full_description_en?: string | null;
  icon_url?: string;
  category_id: string;
  category_slug?: UserCategory;
  category_name?: string;
  business_type?: BusinessType | null;
  business_classification?: BusinessClassification | null;
  organization_type?: OrganizationType | null;
  special_need?: SpecialNeedType | null;
  platform_id: string;
  platform_slug?: PlatformType;
  platform_name?: string;
  accounting_method?: AccountingMethod | 'both' | null;
  is_offline: boolean | number;
  is_online: boolean | number;
  system_requirements?: string;
  status: AppStatus;
  featured?: boolean | number;
  sort_order?: number;
  created_at: string;
  updated_at: string;
  latest_version?: ApplicationVersion;
  versions?: ApplicationVersion[];
  download_count?: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  created_at: string;
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: string;
  last_login_at?: string;
}

export interface SiteSettings {
  site_name: string;
  site_tagline: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  max_upload_size_mb: string;
}

export interface WizardSelection {
  step: 1 | 2 | 3 | 4 | 5 | 6;
  category: UserCategory | null;
  businessType: BusinessType | null;
  businessClassification: BusinessClassification | null;
  organizationType: OrganizationType | null;
  specialNeed: SpecialNeedType | null;
  platform: PlatformType | null;
  accountingMethod: AccountingMethod | null;
}

export interface DashboardStats {
  totalApps: number;
  publishedApps: number;
  draftApps: number;
  totalVersions: number;
  totalStorageBytes: number;
  totalDownloads: number;
  unreadMessages: number;
}

export interface AppDownloader {
  id: string;
  full_name: string;
  whatsapp: string;
  city: string;
  email: string;
  app_slug: string;
  app_name: string;
  version_number?: string;
  downloaded_at: string;
}


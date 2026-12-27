import React, { useState, useEffect } from 'react';
import { 
  Save, 
  Upload, 
  CheckCircle, 
  AlertCircle,
  Globe,
  Image as ImageIcon,
  Trash2
} from 'lucide-react';
import { 
  Application, 
  UserCategory, 
  BusinessType, 
  BusinessClassification, 
  OrganizationType, 
  SpecialNeedType,
  AccountingMethod,
  PlatformType 
} from '../../types';
import { 
  USER_CATEGORIES, 
  BUSINESS_TYPES, 
  TRADE_CLASSIFICATIONS, 
  ORGANIZATION_TYPES, 
  SPECIAL_NEED_TYPES,
  PLATFORMS 
} from '../../lib/constants';
import { api } from '../../lib/api';

interface AdminAppFormProps {
  appId?: string;
  setTab: (tab: 'dashboard' | 'apps' | 'app_form' | 'messages' | 'downloaders' | 'settings', editId?: string) => void;
}

export const AdminAppForm: React.FC<AdminAppFormProps> = ({ appId, setTab }) => {
  const isEditing = Boolean(appId);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    short_description: '',
    full_description: '',
    name_en: '',
    short_description_en: '',
    full_description_en: '',
    icon_url: '',
    category_id: 'cat_umkm',
    category_slug: 'umkm' as UserCategory,
    business_type: '' as BusinessType | '',
    business_classification: '' as BusinessClassification | '',
    organization_type: '' as OrganizationType | '',
    special_need: '' as SpecialNeedType | '',
    accounting_method: 'cash_basis' as AccountingMethod | 'both',
    platform_id: 'plat_android',
    platform_slug: 'android-offline' as PlatformType,
    is_offline: 1,
    is_online: 0,
    system_requirements: 'Android 7.0+ (Nougat), RAM 1 GB',
    status: 'draft' as 'draft' | 'published',
    featured: 0,
    sort_order: 0,
  });

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Loaded Application (for editing)
  const [existingApp, setExistingApp] = useState<Application | null>(null);

  // APK / Web Link Distribution State
  const [releaseMode, setReleaseMode] = useState<'file' | 'url'>('file');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState('');
  const [versionNumber, setVersionNumber] = useState('');
  const [releaseNotes, setReleaseNotes] = useState('');
  const [isLatestVersion, setIsLatestVersion] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [calculatedSha, setCalculatedSha] = useState<string | null>(null);

  // Load existing app if editing
  useEffect(() => {
    if (appId) {
      setLoading(true);
      api.getApplicationBySlug(appId).then((app) => {
        setExistingApp(app);
        setFormData({
          name: app.name,
          slug: app.slug,
          short_description: app.short_description,
          full_description: app.full_description,
          name_en: app.name_en || '',
          short_description_en: app.short_description_en || '',
          full_description_en: app.full_description_en || '',
          icon_url: app.icon_url || '',
          category_id: app.category_id,
          category_slug: (app.category_slug || 'umkm') as UserCategory,
          business_type: (app.business_type || '') as BusinessType | '',
          business_classification: (app.business_classification || '') as BusinessClassification | '',
          organization_type: (app.organization_type || '') as OrganizationType | '',
          special_need: (app.special_need || '') as SpecialNeedType | '',
          accounting_method: (app.accounting_method || 'cash_basis') as AccountingMethod | 'both',
          platform_id: app.platform_id,
          platform_slug: (app.platform_slug || 'android-offline') as PlatformType,
          is_offline: app.is_offline ? 1 : 0,
          is_online: app.is_online ? 1 : 0,
          system_requirements: app.system_requirements || '',
          status: app.status,
          featured: app.featured ? 1 : 0,
          sort_order: app.sort_order || 0,
        });
        if (app.platform_slug === 'website' || app.latest_version?.file_key === 'web') {
          setReleaseMode('url');
        }
      }).catch((err) => {
        setErrorMsg(`Gagal memuat aplikasi: ${err.message}`);
      }).finally(() => {
        setLoading(false);
      });
    }
  }, [appId]);

  // Auto-generate slug from name if creating
  const handleNameChange = (name: string) => {
    const autoSlug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    setFormData((prev) => ({
      ...prev,
      name,
      slug: !isEditing ? autoSlug : prev.slug,
    }));
  };

  // Resize & encode chosen app icon image (max 256x256 PNG data URL)
  const handleIconFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Pilih file gambar yang valid (PNG, JPG, atau WebP).');
      return;
    }
    setErrorMsg(null);

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Center-crop to square
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const dataUrl = canvas.toDataURL('image/png');
        setFormData((prev) => ({ ...prev, icon_url: dataUrl }));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleCategoryChange = (slug: UserCategory) => {
    const id = `cat_${slug}`;
    setFormData((prev) => ({
      ...prev,
      category_slug: slug,
      category_id: id,
      // Reset business/org fields if incompatible
      business_type: slug === 'umkm' || slug === 'perusahaan' ? prev.business_type : '',
      business_classification: slug === 'umkm' || slug === 'perusahaan' ? prev.business_classification : '',
      organization_type: slug === 'yayasan' ? prev.organization_type : '',
      special_need: slug === 'khusus' ? prev.special_need : '',
      accounting_method: slug === 'pribadi' ? 'cash_basis' : prev.accounting_method,
    }));
  };

  const handlePlatformChange = (slug: PlatformType) => {
    let id = 'plat_android';
    let isOff = 1;
    let isOn = 0;

    if (slug === 'desktop-offline') {
      id = 'plat_desktop';
      isOff = 1;
      isOn = 0;
    } else if (slug === 'website') {
      id = 'plat_web';
      isOff = 0;
      isOn = 1;
    } else if (slug === 'offline-online') {
      id = 'plat_hybrid';
      isOff = 1;
      isOn = 1;
    }

    setFormData((prev) => ({
      ...prev,
      platform_slug: slug,
      platform_id: id,
      is_offline: isOff,
      is_online: isOn,
    }));
    if (slug === 'website') {
      setReleaseMode('url');
    } else {
      setReleaseMode('file');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (!formData.name || !formData.slug || !formData.short_description) {
      setErrorMsg('Nama aplikasi, slug, dan deskripsi singkat harus diisi.');
      return;
    }

    setLoading(true);
    const payload: Partial<Application> = {
      ...formData,
      business_type: formData.business_type ? (formData.business_type as BusinessType) : null,
      business_classification: formData.business_classification ? (formData.business_classification as BusinessClassification) : null,
      organization_type: formData.organization_type ? (formData.organization_type as OrganizationType) : null,
      special_need: formData.special_need ? (formData.special_need as SpecialNeedType) : null,
      accounting_method: formData.accounting_method,
    };

    try {
      if (isEditing && appId) {
        await api.updateApplication(appId, payload);
        setSuccessMsg('Informasi aplikasi berhasil diperbarui!');
      } else {
        const res = await api.createApplication(payload);
        setSuccessMsg('Aplikasi baru berhasil ditambahkan! Silakan unggah versi APK di bawah ini.');
        if (res.id) {
          // Switch to edit mode so admin can immediately upload APK
          setTimeout(() => setTab('app_form', res.id), 1200);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan saat menyimpan data.');
    } finally {
      setLoading(false);
    }
  };

  // APK Upload or Website URL Handler
  const handleUploadApk = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    setUploadSuccess(null);
    setCalculatedSha(null);

    const targetAppId = appId || existingApp?.id;
    if (!targetAppId) {
      setUploadError('Simpan data aplikasi terlebih dahulu sebelum menambahkan rilis.');
      return;
    }

    if (!versionNumber) {
      setUploadError('Nomor versi wajib diisi (contoh: 1.0.0).');
      return;
    }

    if (releaseMode === 'url') {
      const trimmedUrl = externalUrl.trim();
      if (!trimmedUrl || (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://'))) {
        setUploadError('Masukkan link website yang valid (diawali dengan http:// atau https://).');
        return;
      }

      setUploadProgress(true);
      try {
        const res = await api.addWebLinkVersion(targetAppId, {
          external_url: trimmedUrl,
          version_number: versionNumber.trim(),
          release_notes: releaseNotes.trim() || 'Tautan aplikasi web.',
          is_latest: isLatestVersion,
        });
        setUploadSuccess(res.message || 'Link website aplikasi berhasil disimpan.');
        setExternalUrl('');
        setVersionNumber('');
        setReleaseNotes('');
        const refreshed = await api.getApplicationBySlug(targetAppId);
        setExistingApp(refreshed);
      } catch (err: any) {
        setUploadError(err.message || 'Gagal menyimpan link website.');
      } finally {
        setUploadProgress(false);
      }
      return;
    }

    if (!uploadFile) {
      setUploadError('Pilih berkas APK/ZIP/EXE terlebih dahulu.');
      return;
    }

    // Client-side quick check
    if (!uploadFile.name.endsWith('.apk') && !uploadFile.name.endsWith('.zip') && !uploadFile.name.endsWith('.exe')) {
      setUploadError('Hanya file dengan ekstensi .apk, .zip, atau .exe yang diperbolehkan.');
      return;
    }

    // Size limit check (50 MB default)
    if (uploadFile.size > 50 * 1024 * 1024) {
      setUploadError('Ukuran file melebihi batas 50 MB.');
      return;
    }

    setUploadProgress(true);

    try {
      const data = new FormData();
      data.append('file', uploadFile);
      data.append('version_number', versionNumber);
      data.append('release_notes', releaseNotes || 'Pembaruan rilis.');
      data.append('is_latest', isLatestVersion ? '1' : '0');

      const res = await api.uploadApkVersion(targetAppId, data);
      setUploadSuccess(res.message || 'File APK berhasil diunggah.');
      setCalculatedSha(res.version?.sha256_hash || null);

      // Reset file input
      setUploadFile(null);
      setVersionNumber('');
      setReleaseNotes('');

      // Refresh app data
      const refreshed = await api.getApplicationBySlug(targetAppId);
      setExistingApp(refreshed);
    } catch (err: any) {
      setUploadError(err.message || 'Gagal mengunggah file.');
    } finally {
      setUploadProgress(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          {isEditing ? `Sunting Aplikasi: ${formData.name || 'Aplikasi'}` : 'Tambah Aplikasi Baru'}
        </h1>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-start gap-2.5">
          <CheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Metadata Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6">
        <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
          1. Metadata & Identitas Aplikasi
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Nama Aplikasi
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Kasara Kasir Retail"
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 text-sm"
            />
          </div>

          {/* Slug */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Slug URL (Unik)
            </label>
            <input
              type="text"
              required
              placeholder="kasara-kasir-retail"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 text-sm font-mono text-xs"
            />
          </div>
        </div>

        {/* App Icon Upload */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
            {formData.icon_url ? (
              <img
                src={formData.icon_url}
                alt="Pratinjau Ikon Aplikasi"
                className="w-full h-full object-cover"
              />
            ) : (
              <ImageIcon className="w-7 h-7 text-slate-300" />
            )}
          </div>
          <div className="flex-1 space-y-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Ikon / Logo Aplikasi <span className="text-slate-400 font-normal normal-case">(Opsional, PNG/JPG/WebP)</span>
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleIconFileChange}
                className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
              />
              {formData.icon_url && (
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, icon_url: '' }))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Ikon</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Short Description */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Deskripsi Singkat (Ringkasan pada Kartu)
          </label>
          <input
            type="text"
            required
            placeholder="Aplikasi kasir mandiri offline untuk toko kelontong dan minimarket."
            value={formData.short_description}
            onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 text-sm"
          />
        </div>

        {/* Full Description */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Deskripsi Lengkap (Halaman Detail)
          </label>
          <textarea
            rows={5}
            placeholder="Jelaskan fitur-fitur utama, alur transaksi, dan keunggulan aplikasi..."
            value={formData.full_description}
            onChange={(e) => setFormData({ ...formData, full_description: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 text-sm"
          />
        </div>

        {/* Optional English Translation Fields */}
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-4">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand-600" />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Versi Bahasa Inggris (Opsional — tampil saat pengunjung memilih EN)
            </h3>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Nama Aplikasi (English)
            </label>
            <input
              type="text"
              placeholder="Example: Family Cashbook"
              value={formData.name_en}
              onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-brand-500 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Deskripsi Singkat (English)
            </label>
            <input
              type="text"
              placeholder="Practical Android app for recording and managing family finances."
              value={formData.short_description_en}
              onChange={(e) => setFormData({ ...formData, short_description_en: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-brand-500 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Deskripsi Lengkap (English)
            </label>
            <textarea
              rows={4}
              placeholder="Describe the key features, workflow, and benefits of the app in English..."
              value={formData.full_description_en}
              onChange={(e) => setFormData({ ...formData, full_description_en: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-brand-500 text-sm"
            />
          </div>
        </div>

        {/* Categories & Classifications */}
        <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 pt-4">
          2. Klasifikasi & Pencocokan Kebutuhan
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Category */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Kategori Pengguna
            </label>
            <select
              value={formData.category_slug}
              onChange={(e) => handleCategoryChange(e.target.value as UserCategory)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
            >
              {USER_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.title}
                </option>
              ))}
            </select>
          </div>

          {/* Platform */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Platform Aplikasi
            </label>
            <select
              value={formData.platform_slug}
              onChange={(e) => handlePlatformChange(e.target.value as PlatformType)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
            >
              {PLATFORMS.map((plt) => (
                <option key={plt.id} value={plt.id}>
                  {plt.title}
                </option>
              ))}
            </select>
          </div>

          {/* Accounting Method (Metode Pencatatan) */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Metode Pencatatan Keuangan
            </label>
            <select
              value={formData.accounting_method}
              onChange={(e) =>
                setFormData({ ...formData, accounting_method: e.target.value as AccountingMethod | 'both' })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value="cash_basis">Pencatatan Sederhana (Cash Basis)</option>
              <option value="accrual_basis">Pencatatan Akrual (Akrual Basis)</option>
              <option value="both">Keduanya (Cash Basis & Akrual Basis)</option>
            </select>
          </div>
        </div>

        {/* Conditional Fields based on Category */}
        {(formData.category_slug === 'umkm' || formData.category_slug === 'perusahaan') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 p-4 rounded-2xl bg-blue-50/50 border border-blue-100">
            <div>
              <label className="block text-xs font-bold text-blue-900 uppercase tracking-wider mb-1">
                Jenis Usaha
              </label>
              <select
                value={formData.business_type}
                onChange={(e) => setFormData({ ...formData, business_type: e.target.value as BusinessType })}
                className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-white text-xs font-medium"
              >
                <option value="">Pilih Jenis Usaha...</option>
                {BUSINESS_TYPES.map((bt) => (
                  <option key={bt.id} value={bt.id}>
                    {bt.title}
                  </option>
                ))}
              </select>
            </div>

            {formData.business_type === 'dagang' && (
              <div>
                <label className="block text-xs font-bold text-blue-900 uppercase tracking-wider mb-1">
                  Klasifikasi Usaha Dagang
                </label>
                <select
                  value={formData.business_classification}
                  onChange={(e) => setFormData({ ...formData, business_classification: e.target.value as BusinessClassification })}
                  className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-white text-xs font-medium"
                >
                  <option value="">Pilih Klasifikasi...</option>
                  {TRADE_CLASSIFICATIONS.map((tc) => (
                    <option key={tc.id} value={tc.id}>
                      {tc.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {formData.category_slug === 'yayasan' && (
          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100">
            <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider mb-1">
              Jenis Organisasi
            </label>
            <select
              value={formData.organization_type}
              onChange={(e) => setFormData({ ...formData, organization_type: e.target.value as OrganizationType })}
              className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-white text-xs font-medium"
            >
              <option value="">Pilih Bentuk Organisasi...</option>
              {ORGANIZATION_TYPES.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {formData.category_slug === 'khusus' && (
          <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100">
            <label className="block text-xs font-bold text-purple-900 uppercase tracking-wider mb-1">
              Jenis Kebutuhan Khusus
            </label>
            <select
              value={formData.special_need}
              onChange={(e) => setFormData({ ...formData, special_need: e.target.value as SpecialNeedType })}
              className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs font-medium"
            >
              <option value="">Pilih Kebutuhan Khusus...</option>
              {SPECIAL_NEED_TYPES.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* System requirements */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Persyaratan Sistem Minimum
          </label>
          <input
            type="text"
            placeholder="Android 7.0+, RAM 1 GB, Penyimpanan kosong 50 MB"
            value={formData.system_requirements}
            onChange={(e) => setFormData({ ...formData, system_requirements: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 text-sm"
          />
        </div>

        {/* Toggles & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Status Publikasi
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as 'draft' | 'published' })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold"
            >
              <option value="draft">Draft (Disembunyikan)</option>
              <option value="published">Published (Tayang ke Publik)</option>
            </select>
          </div>

          <div className="flex items-center gap-3 pt-6">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(formData.featured)}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked ? 1 : 0 })}
                className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
              />
              <span>Tandai Sebagai Unggulan</span>
            </label>
          </div>

          <div className="flex items-center gap-3 pt-6">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(formData.is_offline)}
                onChange={(e) => setFormData({ ...formData, is_offline: e.target.checked ? 1 : 0 })}
                className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
              />
              <span>Mendukung Mode Offline</span>
            </label>
          </div>
        </div>

        {/* Save button */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white bg-slate-900 hover:bg-slate-800 shadow-sm transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Menyimpan...' : isEditing ? 'Simpan Perubahan' : 'Buat & Lanjut ke Upload APK'}</span>
          </button>
        </div>
      </form>

      {/* APK Upload & Website Link Section (Only visible when editing an existing app) */}
      {isEditing && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                3. Distribusi Aplikasi (Unggah Berkas atau Link Website)
              </h2>
            </div>
            {releaseMode === 'file' && (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                Maksimal 50 MB
              </span>
            )}
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 max-w-md">
            <button
              type="button"
              onClick={() => {
                setReleaseMode('file');
                setUploadError(null);
              }}
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                releaseMode === 'file'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Unggah Berkas (.APK/.EXE)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setReleaseMode('url');
                setUploadError(null);
              }}
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                releaseMode === 'url'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Link Unduhan / Web (URL)</span>
            </button>
          </div>

          {uploadSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>{uploadSuccess}</span>
              </div>
              {calculatedSha && (
                <div className="text-[11px] font-mono bg-white p-2.5 rounded-lg border border-emerald-300 break-all">
                  SHA-256: {calculatedSha}
                </div>
              )}
            </div>
          )}

          {uploadError && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{uploadError}</span>
            </div>
          )}

          <form onSubmit={handleUploadApk} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {releaseMode === 'file' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Pilih File (.apk / .zip / .exe)
                  </label>
                  <input
                    type="file"
                    accept=".apk,.zip,.exe"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer border border-slate-300 rounded-xl p-1"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    URL Website atau Link Unduh APK
                  </label>
                  <input
                    type="url"
                    placeholder="https://github.com/.../app.apk atau https://app.kasara.id"
                    value={externalUrl}
                    onChange={(e) => setExternalUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nomor Versi
                </label>
                <input
                  type="text"
                  placeholder="Contoh: 1.0.0"
                  value={versionNumber}
                  onChange={(e) => setVersionNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 text-sm font-mono text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Catatan Rilis (Release Notes)
              </label>
              <input
                type="text"
                placeholder="Rilis perdana, perbaikan bug cetak struk bluetooth..."
                value={releaseNotes}
                onChange={(e) => setReleaseNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 text-sm"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={isLatestVersion}
                  onChange={(e) => setIsLatestVersion(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
                />
                <span>Tandai sebagai versi rilis utama (Latest Version)</span>
              </label>

              <button
                type="submit"
                disabled={uploadProgress}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-600/25 transition-all disabled:opacity-50"
              >
                {releaseMode === 'file' ? <Upload className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
                <span>
                  {uploadProgress
                    ? 'Menyimpan...'
                    : releaseMode === 'file'
                    ? 'Unggah Berkas APK'
                    : 'Simpan Link URL'}
                </span>
              </button>
            </div>
          </form>

          {/* List of existing versions */}
          <div className="pt-6 border-t border-slate-100 space-y-3">
            <h3 className="font-bold text-slate-900 text-sm">Riwayat Berkas & Tautan Versi ({existingApp?.versions?.length || 0})</h3>
            {existingApp?.versions && existingApp.versions.length > 0 ? (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {existingApp.versions.map((ver) => {
                  const isWebLink = ver.file_key === 'web' || ver.download_url?.startsWith('http');
                  return (
                    <div key={ver.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-white">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">v{ver.version_number}</span>
                          {ver.is_latest ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                              Latest
                            </span>
                          ) : null}
                          <span className="text-slate-400 font-mono text-[11px]">
                            {isWebLink ? ver.download_url : ver.file_name}
                          </span>
                        </div>
                        <p className="text-slate-500 text-[11px] mt-0.5">{ver.release_notes || 'Pembaruan rilis.'}</p>
                        {ver.sha256_hash && (
                          <div className="text-[10px] font-mono text-slate-400 mt-1 truncate max-w-md">
                            SHA256: {ver.sha256_hash}
                          </div>
                        )}
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-slate-500 text-[11px] block">
                          {isWebLink ? 'Link Website' : `${(ver.file_size / (1024 * 1024)).toFixed(1)} MB`}
                        </span>
                        <span className="text-slate-400 text-[10px]">
                          {new Date(ver.created_at).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Belum ada versi berkas atau link website yang ditambahkan untuk aplikasi ini.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

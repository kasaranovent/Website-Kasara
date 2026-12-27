import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  ArrowRight,
  Download, 
  ExternalLink, 
  HardDrive, 
  ShieldCheck, 
  Copy, 
  Check, 
  Calendar, 
  Cpu, 
  FileText,
  History,
  WifiOff,
  X,
  User,
  Phone,
  MapPin,
  Mail,
  AlertCircle,
  UtensilsCrossed,
  Store,
  Briefcase,
  Factory,
  Building2,
  Wallet,
  Smartphone,
  Globe
} from 'lucide-react';
import { Application, ApplicationVersion } from '../types';
import { api, getLastDownloaderProfile } from '../lib/api';
import { PlatformBadge } from '../components/Badge';
import { useLanguage, translateCategoryLabel } from '../lib/i18n';

interface AppDetailProps {
  slug: string;
  navigate: (path: string, param?: string) => void;
}

export const AppDetail: React.FC<AppDetailProps> = ({ slug, navigate }) => {
  const { lang, isEn } = useLanguage();
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedHash, setCopiedHash] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);

  // Pre-Download Form Modal (Nama, Nomor WA, Kota, Gmail)
  const [pendingVersion, setPendingVersion] = useState<ApplicationVersion | null>(null);
  const [dlName, setDlName] = useState('');
  const [dlWhatsapp, setDlWhatsapp] = useState('');
  const [dlCity, setDlCity] = useState('');
  const [dlEmail, setDlEmail] = useState('');
  const [dlSubmitting, setDlSubmitting] = useState(false);
  const [dlError, setDlError] = useState<string | null>(null);

  useEffect(() => {
    const fetchApp = async () => {
      setLoading(true);
      try {
        const data = await api.getApplicationBySlug(slug);
        setApp(data);
      } catch (err) {
        console.error('Failed to fetch app detail:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchApp();
  }, [slug]);

  const copyChecksum = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes || bytes === 0) return 'N/A';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  const triggerActualDownload = (version: ApplicationVersion) => {
    if (!app) return;

    api.recordLocalDownload(app.slug, app.name, version.version_number);

    if (
      app.platform_slug === 'website' ||
      version.file_key === 'web' ||
      version.download_url?.startsWith('http://') ||
      version.download_url?.startsWith('https://')
    ) {
      window.open(version.download_url || '#', '_blank');
      return;
    }

    // Direct download trigger
    setDownloading(true);
    const link = document.createElement('a');
    link.href = version.download_url || `/api/download/${app.slug}/${version.id}`;
    link.download = version.file_name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setDownloading(false), 1500);
  };

  const handleDownloadClick = (version: ApplicationVersion) => {
    const isWebsiteApp = app?.platform_slug === 'website';

    if (isWebsiteApp) {
      triggerActualDownload(version);
      return;
    }

    const saved = getLastDownloaderProfile();
    if (saved) {
      setDlName(saved.full_name || '');
      setDlWhatsapp(saved.whatsapp || '');
      setDlCity(saved.city || '');
      setDlEmail(saved.email || '');
    }
    setDlError(null);
    setPendingVersion(version);
  };

  const handleDownloaderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!app || !pendingVersion) return;
    setDlError(null);

    const name = dlName.trim();
    const whatsapp = dlWhatsapp.trim();
    const city = dlCity.trim();
    const email = dlEmail.trim();

    if (!name || !whatsapp || !city || !email) {
      setDlError(
        isEn
          ? 'Please fill in your name, WhatsApp number, city, and Gmail.'
          : 'Mohon lengkapi nama, nomor WhatsApp, kota, dan Gmail Anda.'
      );
      return;
    }
    if (whatsapp.replace(/\D/g, '').length < 9) {
      setDlError(
        isEn
          ? 'Invalid WhatsApp number format (minimum 9 digits).'
          : 'Format nomor WhatsApp tidak valid (minimal 9 digit).'
      );
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setDlError(
        isEn ? 'Invalid Gmail / email address format.' : 'Format alamat Gmail / email tidak valid.'
      );
      return;
    }

    const targetVersion = pendingVersion;

    setDlSubmitting(true);
    try {
      await api.submitDownloader({
        full_name: name,
        whatsapp,
        city,
        email,
        app_slug: app.slug,
        app_name: app.name,
        version_number: pendingVersion.version_number,
      });
      setPendingVersion(null);
      triggerActualDownload(targetVersion);
    } catch (err: any) {
      setDlError(
        err.message || (isEn ? 'Failed to save data. Please try again.' : 'Gagal menyimpan data. Silakan coba lagi.')
      );
    } finally {
      setDlSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 max-w-5xl mx-auto px-4 text-center">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500 text-sm">
          {isEn ? 'Loading application details...' : 'Memuat informasi aplikasi...'}
        </p>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="py-20 max-w-lg mx-auto px-4 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          {isEn ? 'Application Not Found' : 'Aplikasi Tidak Ditemukan'}
        </h2>
        <p className="text-slate-500 text-sm">
          {isEn
            ? `Application "${slug}" was not found or has not been published yet.`
            : `Aplikasi dengan pengenal "${slug}" tidak ditemukan atau belum dipublikasikan oleh pengelola.`}
        </p>
        <button
          onClick={() => navigate('/katalog')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isEn ? 'Back to Catalog' : 'Kembali ke Katalog'}</span>
        </button>
      </div>
    );
  }

  const latest = app.latest_version;
  const isWeb = app.platform_slug === 'website';
  const displayName = (isEn && app.name_en?.trim()) || app.name;
  const displayShortDesc = (isEn && app.short_description_en?.trim()) || app.short_description;
  const displayFullDesc = (isEn && app.full_description_en?.trim()) || app.full_description;

  const renderAppIcon = () => {
    if (app.icon_url) {
      return (
        <img
          src={app.icon_url}
          alt={app.name}
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border border-slate-200/80 shadow-sm shrink-0"
        />
      );
    }

    const lower = `${app.name} ${app.business_type || ''} ${app.category_slug || ''}`.toLowerCase();
    let IconComp = isWeb ? Globe : Smartphone;
    if (lower.includes('kuliner') || lower.includes('makan') || lower.includes('warung')) {
      IconComp = UtensilsCrossed;
    } else if (lower.includes('factory') || lower.includes('manufaktur') || lower.includes('pabrik')) {
      IconComp = Factory;
    } else if (lower.includes('dagang') || lower.includes('toko') || lower.includes('retail')) {
      IconComp = Store;
    } else if (lower.includes('jasa')) {
      IconComp = Briefcase;
    } else if (lower.includes('yayasan') || lower.includes('perusahaan')) {
      IconComp = Building2;
    } else if (lower.includes('pribadi')) {
      IconComp = Wallet;
    }

    return (
      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/20 flex items-center justify-center shrink-0">
        <IconComp className="w-10 h-10 sm:w-12 sm:h-12" />
      </div>
    );
  };

  return (
    <div className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-6">
      {/* Top Navigation */}
      <div>
        <button
          onClick={() => navigate('/katalog')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isEn ? 'Back to App Catalog' : 'Kembali ke Katalog Aplikasi'}</span>
        </button>
      </div>

      {/* Hero Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            {renderAppIcon()}

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <PlatformBadge platformSlug={app.platform_slug} platformName={app.platform_name} />
                {app.is_offline ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    <WifiOff className="w-3.5 h-3.5 text-slate-500" />
                    <span>{isEn ? 'Standalone Offline' : 'Mandiri Offline'}</span>
                  </span>
                ) : null}
                {app.category_name && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-50 text-brand-700">
                    {translateCategoryLabel(app.category_slug, app.category_name, lang)}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {displayName}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                {displayShortDesc}
              </p>
            </div>
          </div>

          {/* Primary Action Button Card */}
          <div className="bg-slate-50/90 p-5 rounded-2xl border border-slate-200/80 lg:w-72 shrink-0 flex flex-col justify-between space-y-4">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 block">
                {isEn ? 'MAIN RELEASE' : 'RILIS UTAMA'}
              </span>
              {latest ? (
                <div>
                  <div className="text-2xl font-extrabold text-slate-900">v{latest.version_number}</div>
                  <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5" />
                    <span>{formatFileSize(latest.file_size)}</span>
                  </div>
                </div>
              ) : (
                <div className="text-sm font-semibold text-slate-400 italic">
                  {isEn ? 'Ready for Release' : 'Siap Rilis'}
                </div>
              )}
            </div>

            {latest ? (
              <button
                onClick={() => handleDownloadClick(latest)}
                disabled={downloading}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-600/25 transition-all active:scale-95 disabled:opacity-50"
              >
                {isWeb ? (
                  <>
                    <ExternalLink className="w-4 h-4" />
                    <span>{isEn ? 'Open Web App' : 'Buka Web Aplikasi'}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>
                      {downloading
                        ? isEn ? 'Downloading...' : 'Mengunduh...'
                        : isEn ? 'Download App (.APK)' : 'Unduh Aplikasi (.APK)'}
                    </span>
                  </>
                )}
              </button>
            ) : (
              <div className="text-xs text-center py-2 px-3 bg-slate-200/70 rounded-lg text-slate-600 font-medium">
                {isEn ? 'No release file uploaded yet' : 'Belum ada berkas versi yang diunggah'}
              </div>
            )}
          </div>
        </div>

        {/* System & Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-6 text-sm">
          <div className="flex items-start gap-3">
            <Cpu className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs text-slate-500 font-medium block">
                {isEn ? 'System Requirements' : 'Persyaratan Sistem'}
              </span>
              <span className="font-semibold text-slate-800 text-xs sm:text-sm">
                {app.system_requirements || (isEn ? 'Android 7.0 or above' : 'Android 7.0 ke atas')}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs text-slate-500 font-medium block">
                {isEn ? 'Last Updated:' : 'Pembaruan Terakhir:'}
              </span>
              <span className="font-semibold text-slate-800 text-xs sm:text-sm">
                {new Date(app.updated_at || app.created_at).toLocaleDateString(isEn ? 'en-US' : 'id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs text-slate-500 font-medium block">
                {isEn ? 'Integrity Verification' : 'Verifikasi Integritas'}
              </span>
              <span className="font-semibold text-slate-800 text-xs sm:text-sm">
                {latest ? 'SHA-256' : isEn ? 'No File Yet' : 'Belum Ada Berkas'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Card 2: Verifikasi Keaslian File */}
      {latest && latest.sha256_hash && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm space-y-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                {isEn ? 'File Authenticity Verification' : 'Verifikasi Keaslian File'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {isEn
                  ? 'SHA-256 checksum to verify that your downloaded file matches the official release.'
                  : 'Kode SHA-256 untuk memastikan file yang diunduh sesuai dengan versi resmi.'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/90">
            <span className="font-mono text-xs sm:text-sm text-slate-700 truncate select-all">
              {latest.sha256_hash}
            </span>
            <button
              type="button"
              onClick={() => copyChecksum(latest.sha256_hash)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 shadow-2xs transition-colors shrink-0"
              title={isEn ? 'Copy Hash' : 'Salin Hash'}
            >
              {copiedHash ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">{isEn ? 'Copied' : 'Tersalin'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>{isEn ? 'Copy' : 'Salin'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Card 3: Deskripsi & Lingkup Aplikasi (Ringkas + Selengkapnya) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                {isEn ? 'Description & App Scope' : 'Deskripsi & Lingkup Aplikasi'}
              </h2>
              {!showFullDesc && (
                <p className="text-xs sm:text-sm text-slate-500 truncate mt-0.5">
                  {displayFullDesc || displayShortDesc}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowFullDesc((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-brand-600 hover:text-brand-700 shrink-0 transition-colors"
          >
            <span>
              {showFullDesc
                ? isEn ? 'Close' : 'Tutup'
                : isEn ? 'Read More' : 'Selengkapnya'}
            </span>
            <ArrowRight className={`w-4 h-4 transition-transform ${showFullDesc ? 'rotate-90' : ''}`} />
          </button>
        </div>

        {showFullDesc && (
          <div className="mt-5 pt-5 border-t border-slate-100 space-y-6">
            <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
              {displayFullDesc}
            </div>

            {app.versions && app.versions.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-slate-500" />
                  <h3 className="font-bold text-slate-900 text-sm">
                    {isEn ? 'Version History' : 'Riwayat Versi'}
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {app.versions.map((ver) => (
                    <div
                      key={ver.id}
                      className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">
                          {isEn ? 'Version' : 'Versi'} {ver.version_number}
                        </span>
                        {ver.is_latest ? (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                            {isEn ? 'Latest' : 'Terbaru'}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-slate-600 text-[11px] leading-relaxed">
                        {ver.release_notes || (isEn ? 'Release update.' : 'Pembaruan rilis.')}
                      </p>
                      <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                        <span>{new Date(ver.created_at).toLocaleDateString(isEn ? 'en-US' : 'id-ID')}</span>
                        <span>{formatFileSize(ver.file_size)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Pre-Download Form Modal (Nama, Nomor WA, Kota, Gmail) */}
      {pendingVersion && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
            <div className="p-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
              <h3 className="text-lg font-extrabold text-slate-900">
                {isEn ? 'Download Application' : 'Unduh Aplikasi'}
              </h3>
              <button
                type="button"
                onClick={() => setPendingVersion(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70"
                aria-label={isEn ? 'Close' : 'Tutup'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDownloaderSubmit} className="p-6 space-y-4">
              {dlError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                  <span>{dlError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {isEn ? 'Name' : 'Nama'} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder={isEn ? 'Example: John Doe' : 'Contoh: Budi Santoso'}
                    value={dlName}
                    onChange={(e) => setDlName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {isEn ? 'WhatsApp Number' : 'Nomor WhatsApp'} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    placeholder="0812-3456-7890"
                    value={dlWhatsapp}
                    onChange={(e) => setDlWhatsapp(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {isEn ? 'City' : 'Kota'} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder={isEn ? 'Example: Jakarta' : 'Contoh: Makassar'}
                    value={dlCity}
                    onChange={(e) => setDlCity(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Gmail <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder={isEn ? 'name@gmail.com' : 'nama@gmail.com'}
                    value={dlEmail}
                    onChange={(e) => setDlEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingVersion(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
                >
                  {isEn ? 'Cancel' : 'Batal'}
                </button>
                <button
                  type="submit"
                  disabled={dlSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-600/25 disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {dlSubmitting
                      ? isEn ? 'Processing...' : 'Memproses...'
                      : isEn ? 'Download APK' : 'Unduh APK'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


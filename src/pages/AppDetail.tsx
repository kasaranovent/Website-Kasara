import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Download, 
  ExternalLink, 
  HardDrive, 
  ShieldCheck, 
  Copy, 
  Check, 
  Calendar, 
  Info, 
  Cpu, 
  FileCheck,
  History,
  AlertTriangle,
  WifiOff,
  Globe
} from 'lucide-react';
import { Application, ApplicationVersion } from '../types';
import { api } from '../lib/api';
import { PlatformBadge } from '../components/Badge';

interface AppDetailProps {
  slug: string;
  navigate: (path: string, param?: string) => void;
}

export const AppDetail: React.FC<AppDetailProps> = ({ slug, navigate }) => {
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedHash, setCopiedHash] = useState(false);
  const [downloading, setDownloading] = useState(false);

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

  const handleDownloadClick = (version: ApplicationVersion) => {
    if (!app) return;
    if (app.platform_slug === 'website') {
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

  if (loading) {
    return (
      <div className="py-20 max-w-5xl mx-auto px-4 text-center">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500 text-sm">Memuat informasi aplikasi...</p>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="py-20 max-w-lg mx-auto px-4 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Aplikasi Tidak Ditemukan</h2>
        <p className="text-slate-500 text-sm">
          Aplikasi dengan pengenal "{slug}" tidak ditemukan atau belum dipublikasikan oleh pengelola.
        </p>
        <button
          onClick={() => navigate('/katalog')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog</span>
        </button>
      </div>
    );
  }

  const latest = app.latest_version;
  const isWeb = app.platform_slug === 'website';
  const isAndroid = app.platform_slug === 'android-offline';

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-10">
      {/* Top Navigation */}
      <div>
        <button
          onClick={() => navigate('/katalog')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog Aplikasi</span>
        </button>
      </div>

      {/* Hero Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 sm:p-10">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-8 border-b border-slate-100">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <PlatformBadge platformSlug={app.platform_slug} platformName={app.platform_name} />
              {app.is_offline ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                  <WifiOff className="w-3.5 h-3.5 text-slate-500" />
                  <span>Mandiri Offline</span>
                </span>
              ) : null}
              {app.category_name && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-50 text-brand-700">
                  {app.category_name}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {app.name}
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              {app.short_description}
            </p>
          </div>

          {/* Primary Action Button Card */}
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 md:w-72 shrink-0 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Rilis Utama:</span>
              {latest ? (
                <div>
                  <div className="text-2xl font-black text-slate-900">v{latest.version_number}</div>
                  <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5" />
                    <span>{formatFileSize(latest.file_size)}</span>
                  </div>
                </div>
              ) : (
                <div className="text-sm font-semibold text-slate-400 italic">Siap Rilis</div>
              )}
            </div>

            {latest ? (
              <button
                onClick={() => handleDownloadClick(latest)}
                disabled={downloading}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-600/30 transition-all active:scale-95 disabled:opacity-50"
              >
                {isWeb ? (
                  <>
                    <ExternalLink className="w-4 h-4" />
                    <span>Buka Web Aplikasi</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>{downloading ? 'Mengunduh...' : 'Unduh Aplikasi (.APK)'}</span>
                  </>
                )}
              </button>
            ) : (
              <div className="text-xs text-center py-2 px-3 bg-slate-200/70 rounded-lg text-slate-600 font-medium">
                Belum ada berkas versi yang diunggah
              </div>
            )}
          </div>
        </div>

        {/* System & Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 text-sm">
          <div className="flex items-start gap-3">
            <Cpu className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs text-slate-500 font-medium block">Persyaratan Sistem:</span>
              <span className="font-semibold text-slate-800 text-xs sm:text-sm">
                {app.system_requirements || 'Android 7.0+ atau browser modern'}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs text-slate-500 font-medium block">Pembaruan Terakhir:</span>
              <span className="font-semibold text-slate-800 text-xs sm:text-sm">
                {new Date(app.updated_at || app.created_at).toLocaleDateString('id-ID', {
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
              <span className="text-xs text-slate-500 font-medium block">Verifikasi Integritas:</span>
              <span className="font-semibold text-emerald-700 text-xs sm:text-sm">
                {latest ? 'SHA-256 Terkalkulasi' : 'Belum Ada Berkas'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Description & Specification */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Full Description */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-8 shadow-sm space-y-4">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Deskripsi & Lingkup Aplikasi
            </h2>
            <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
              {app.full_description}
            </div>
          </div>

          {/* SHA-256 Checksum Card */}
          {latest && latest.sha256_hash && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-8 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-brand-600" />
                  <h3 className="text-lg font-bold text-slate-900">Verifikasi Hash SHA-256</h3>
                </div>
                <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-semibold border border-emerald-200">
                  Checksum Resmi
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Gunakan nilai hash di bawah ini untuk memverifikasi bahwa file APK yang Anda unduh tidak mengalami modifikasi, kerusakan jaringan, atau manipulasi file.
              </p>

              <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900 text-slate-200 font-mono text-xs overflow-x-auto">
                <span className="break-all select-all">{latest.sha256_hash}</span>
                <button
                  onClick={() => copyChecksum(latest.sha256_hash)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors shrink-0"
                  title="Salin Hash"
                >
                  {copiedHash ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              {/* Instructions */}
              <div className="text-xs text-slate-500 bg-slate-50 p-4 rounded-xl border border-slate-200/70 space-y-2">
                <span className="font-bold text-slate-700 block">Cara Memeriksa di Komputer Anda:</span>
                <p>
                  <strong>Windows PowerShell:</strong> <code className="bg-white px-1.5 py-0.5 rounded border border-slate-300">certutil -hashfile "{latest.file_name}" SHA256</code>
                </p>
                <p>
                  <strong>Linux / MacOS:</strong> <code className="bg-white px-1.5 py-0.5 rounded border border-slate-300">sha256sum "{latest.file_name}"</code>
                </p>
                <p className="text-[11px] text-slate-400 italic pt-1">
                  *Catatan: Validasi hash membuktikan keaslian file biner persis dengan server kami. Tetap gunakan pemindaian antivirus lokal pada perangkat Android Anda jika diperlukan.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: Version History & Metadata */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-slate-500" />
              <h3 className="font-bold text-slate-900 text-base">Riwayat Versi</h3>
            </div>

            {app.versions && app.versions.length > 0 ? (
              <div className="space-y-3">
                {app.versions.map((ver) => (
                  <div
                    key={ver.id}
                    className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">Versi {ver.version_number}</span>
                      {ver.is_latest ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                          Terbaru
                        </span>
                      ) : null}
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      {ver.release_notes || 'Pembaruan rilis.'}
                    </p>
                    <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                      <span>{new Date(ver.created_at).toLocaleDateString('id-ID')}</span>
                      <span>{formatFileSize(ver.file_size)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Belum ada riwayat versi sebelumnya.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

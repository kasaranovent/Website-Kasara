import React, { useEffect, useState } from 'react';
import { 
  Layers, 
  CheckCircle, 
  FileEdit, 
  HardDrive, 
  Download, 
  Mail, 
  PlusCircle, 
  ArrowRight,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { DashboardStats } from '../../types';
import { api } from '../../lib/api';

interface AdminDashboardProps {
  setTab: (tab: 'dashboard' | 'apps' | 'app_form' | 'messages' | 'settings', editId?: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ setTab }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const formatStorage = (bytes?: number) => {
    if (!bytes || bytes === 0) return '0 MB';
    const mb = bytes / (1024 * 1024);
    if (mb >= 1024) {
      return `${(mb / 1024).toFixed(2)} GB`;
    }
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Ringkasan Platform Mashall Plan
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Status distribusi aplikasi, kuota penyimpanan Cloudflare R2, dan pesan pengguna.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchStats}
            className="p-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 transition-colors"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setTab('app_form')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-600/25 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Tambah Aplikasi Baru</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Apps */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Aplikasi</span>
            <div className="p-2 bg-brand-50 text-brand-600 rounded-xl">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">{stats?.totalApps ?? '-'}</div>
          <p className="text-xs text-slate-500">Terdaftar di Cloudflare D1</p>
        </div>

        {/* Published */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Dipublikasikan</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-emerald-600">{stats?.publishedApps ?? '-'}</div>
          <p className="text-xs text-slate-500">Aktif & dapat diakses publik</p>
        </div>

        {/* Drafts */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Draft / Internal</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <FileEdit className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-amber-600">{stats?.draftApps ?? '-'}</div>
          <p className="text-xs text-slate-500">Belum tampil di katalog publik</p>
        </div>

        {/* R2 Storage */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Cloudflare R2</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <HardDrive className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{formatStorage(stats?.totalStorageBytes)}</div>
          <p className="text-xs text-slate-500">{stats?.totalVersions ?? 0} berkas APK tersimpan</p>
        </div>
      </div>

      {/* Secondary Stats & Quick Navigation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Messages Alert */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-brand-600" />
                <h3 className="font-bold text-slate-900 text-base">Pesan Masuk Pengguna</h3>
              </div>
              {stats && stats.unreadMessages > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">
                  {stats.unreadMessages} Belum Dibaca
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                  Semua Terbaca
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Pertanyaan atau konsultasi aplikasi dari formulir Hubungi Kami disimpan langsung di database D1.
            </p>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100">
            <button
              onClick={() => setTab('messages')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700"
            >
              <span>Buka Kotak Pesan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Free-tier Cloudflare Quota Notice */}
        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-base">Infrastruktur Bebas Biaya Awal (Rp0)</h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Deployment Mashall Plan memanfaatkan batas gratis Cloudflare:
          </p>
          <ul className="text-xs text-slate-300 space-y-1.5">
            <li>• <strong>Cloudflare R2:</strong> Kuota gratis 10 GB penyimpanan standar / bulan.</li>
            <li>• <strong>Cloudflare D1:</strong> 5.000.000 pembacaan baris / hari & 100.000 penulisan / hari.</li>
            <li>• <strong>Cloudflare Pages:</strong> Unlimited bandwidth & free deployment.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

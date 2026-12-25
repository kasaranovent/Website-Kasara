import React, { useEffect, useState } from 'react';
import {
  Layers,
  CheckCircle,
  FileEdit,
  HardDrive,
  Download,
  BarChart3,
  PieChart,
} from 'lucide-react';
import { Application, DashboardStats } from '../../types';
import { api } from '../../lib/api';

interface AdminDashboardProps {
  setTab: (tab: 'dashboard' | 'apps' | 'app_form' | 'messages' | 'downloaders' | 'settings', editId?: string) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  pribadi: 'Pribadi',
  umkm: 'UMKM',
  perusahaan: 'Perusahaan',
  yayasan: 'Yayasan',
  khusus: 'Kebutuhan Khusus',
};

const BAR_COLORS = [
  'bg-brand-600',
  'bg-emerald-500',
  'bg-indigo-500',
  'bg-amber-500',
  'bg-purple-500',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [apps, setApps] = useState<Application[]>([]);
  const [totalMessages, setTotalMessages] = useState<number>(0);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [statsData, appList, messageList] = await Promise.all([
          api.getDashboardStats(),
          api.getApplications({ status: 'all' }),
          api.getContactMessages(),
        ]);
        setStats(statsData);
        setApps(appList);
        setTotalMessages(messageList.length);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      }
    };
    loadDashboard();
  }, []);

  const formatStorage = (bytes?: number) => {
    if (!bytes || bytes === 0) return '0 MB';
    const mb = bytes / (1024 * 1024);
    if (mb >= 1024) {
      return `${(mb / 1024).toFixed(2)} GB`;
    }
    return `${mb.toFixed(1)} MB`;
  };

  // Chart 1: Applications by Category
  const categoryOrder = ['pribadi', 'umkm', 'perusahaan', 'yayasan', 'khusus'];
  const categoryCounts = categoryOrder.map((cat) => ({
    key: cat,
    label: CATEGORY_LABELS[cat],
    count: apps.filter((a) => a.category_slug === cat || a.category_id === `cat_${cat}`).length,
  }));
  const maxCategoryCount = Math.max(1, ...categoryCounts.map((c) => c.count));

  // Chart 2: Top Applications by Real Downloads
  const topApps = [...apps]
    .sort((a, b) => (b.download_count || 0) - (a.download_count || 0))
    .slice(0, 6);
  const maxDownloads = Math.max(1, ...topApps.map((a) => a.download_count || 0));

  // Chart 3: Platform Activity Overview
  const activityMetrics = [
    { label: 'Aplikasi', value: stats?.totalApps ?? apps.length, color: 'bg-brand-600' },
    { label: 'Publik', value: stats?.publishedApps ?? 0, color: 'bg-emerald-500' },
    { label: 'Unduhan', value: stats?.totalDownloads ?? 0, color: 'bg-indigo-500' },
    { label: 'Pesan', value: totalMessages, color: 'bg-amber-500' },
  ];
  const maxActivity = Math.max(1, ...activityMetrics.map((m) => m.value));

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Dashboard Kasara
        </h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
        {/* Total Apps */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Aplikasi</span>
            <div className="p-2 bg-brand-50 text-brand-600 rounded-xl">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">{stats?.totalApps ?? '-'}</div>
        </div>

        {/* Published */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Dipublikasikan</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-emerald-600">{stats?.publishedApps ?? '-'}</div>
        </div>

        {/* Drafts */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Draft / Internal</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <FileEdit className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-amber-600">{stats?.draftApps ?? '-'}</div>
        </div>

        {/* Total Downloads */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Total Unduhan</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <Download className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">{stats?.totalDownloads ?? 0}</div>
        </div>

        {/* File Storage */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Penyimpanan File</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <HardDrive className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{formatStorage(stats?.totalStorageBytes)}</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Vertical Bar Chart - Ringkasan Aktivitas Platform */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-brand-50 text-brand-600 rounded-xl">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Grafik Aktivitas Platform</h3>
          </div>

          <div className="h-52 flex items-end justify-around gap-4 pt-4 px-2 border-b border-slate-100">
            {activityMetrics.map((item) => {
              const heightPct = item.value === 0 ? 6 : Math.max(12, Math.round((item.value / maxActivity) * 100));
              return (
                <div key={item.label} className="flex-1 flex flex-col items-center justify-end h-full gap-2">
                  <span className="text-xs font-black text-slate-800">{item.value}</span>
                  <div className="w-full max-w-[56px] flex items-end justify-center h-36 bg-slate-100 rounded-t-xl overflow-hidden">
                    <div
                      className={`w-full ${item.color} rounded-t-xl transition-all duration-500`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-600 text-center pb-2">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Horizontal Bar Chart - Aplikasi per Kategori */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <PieChart className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Grafik Aplikasi per Kategori</h3>
          </div>

          <div className="space-y-4">
            {categoryCounts.map((cat, idx) => {
              const widthPct = cat.count === 0 ? 0 : Math.max(8, Math.round((cat.count / maxCategoryCount) * 100));
              return (
                <div key={cat.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{cat.label}</span>
                    <span className="font-black text-slate-900">{cat.count}</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${BAR_COLORS[idx % BAR_COLORS.length]} rounded-full transition-all duration-500`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Chart 3: Applications Download Chart */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Grafik Unduhan per Aplikasi</h3>
        </div>

        <div className="space-y-3.5">
          {topApps.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">Belum ada data aplikasi.</p>
          ) : (
            topApps.map((app) => {
              const count = app.download_count || 0;
              const widthPct = count === 0 ? 0 : Math.max(6, Math.round((count / maxDownloads) * 100));
              return (
                <div key={app.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-4">
                    <span className="font-semibold text-slate-800 truncate">{app.name}</span>
                    <span className="font-black text-slate-900 shrink-0">{count} unduhan</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

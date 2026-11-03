import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  PlusCircle, 
  Edit, 
  Trash2, 
  Globe, 
  CheckCircle, 
  FileEdit, 
  AlertCircle,
  ExternalLink,
  HardDrive
} from 'lucide-react';
import { Application } from '../../types';
import { api } from '../../lib/api';
import { USER_CATEGORIES, PLATFORMS } from '../../lib/constants';
import { PlatformBadge } from '../../components/Badge';

interface AdminAppsListProps {
  setTab: (tab: 'dashboard' | 'apps' | 'app_form' | 'messages' | 'settings', editId?: string) => void;
  navigate: (path: string, param?: string) => void;
}

export const AdminAppsList: React.FC<AdminAppsListProps> = ({ setTab, navigate }) => {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Delete modal state
  const [appToDelete, setAppToDelete] = useState<Application | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchApps = async () => {
    setLoading(true);
    try {
      const data = await api.getApplications({
        status: statusFilter || undefined,
        category: categoryFilter || undefined,
        search: search || undefined,
      });
      setApps(data);
    } catch (err) {
      console.error('Failed to load apps:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, [statusFilter, categoryFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchApps();
  };

  const handleDeleteConfirm = async () => {
    if (!appToDelete) return;
    setIsDeleting(true);
    try {
      await api.deleteApplication(appToDelete.id);
      setAppToDelete(null);
      await fetchApps();
    } catch (err: any) {
      alert(`Gagal menghapus aplikasi: ${err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleStatus = async (app: Application) => {
    const nextStatus = app.status === 'published' ? 'draft' : 'published';
    try {
      await api.updateApplication(app.id, { status: nextStatus });
      await fetchApps();
    } catch (err: any) {
      alert(`Gagal mengubah status: ${err.message}`);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes || bytes === 0) return '-';
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Manajemen Katalog Aplikasi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Tambah, sunting informasi, kelola versi APK di Cloudflare R2, dan atur publikasi.
          </p>
        </div>

        <button
          onClick={() => setTab('app_form')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-brand-600 hover:bg-brand-700 shadow-sm transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Tambah Aplikasi Baru</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari berdasarkan nama atau deskripsi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700"
            >
              <option value="">Semua Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700"
            >
              <option value="">Semua Kategori</option>
              {USER_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs"
            >
              Cari
            </button>
          </div>
        </form>
      </div>

      {/* Apps Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Nama Aplikasi & Slug</th>
                <th className="py-3.5 px-4">Platform & Kategori</th>
                <th className="py-3.5 px-4">Versi Terakhir</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    Memuat daftar aplikasi...
                  </td>
                </tr>
              ) : apps.length > 0 ? (
                apps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Name & Slug */}
                    <td className="py-4 px-4 font-medium text-slate-900">
                      <div className="font-bold text-sm text-slate-900">{app.name}</div>
                      <div className="text-[11px] text-slate-400 font-mono">/{app.slug}</div>
                    </td>

                    {/* Platform & Category */}
                    <td className="py-4 px-4 space-y-1">
                      <PlatformBadge platformSlug={app.platform_slug} platformName={app.platform_name} />
                      <div className="text-[11px] text-slate-500">{app.category_name || '-'}</div>
                    </td>

                    {/* Version */}
                    <td className="py-4 px-4">
                      {app.latest_version ? (
                        <div>
                          <span className="font-bold text-slate-800">v{app.latest_version.version_number}</span>
                          <span className="text-[10px] text-slate-400 block">
                            {formatFileSize(app.latest_version.file_size)}
                          </span>
                        </div>
                      ) : (
                        <span className="italic text-slate-400">Belum ada file</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4">
                      <button
                        onClick={() => toggleStatus(app)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                          app.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                        }`}
                        title="Klik untuk ubah status"
                      >
                        {app.status === 'published' ? (
                          <>
                            <CheckCircle className="w-3 h-3 text-emerald-600" />
                            <span>Published</span>
                          </>
                        ) : (
                          <>
                            <FileEdit className="w-3 h-3 text-amber-600" />
                            <span>Draft</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-4 text-right space-x-2">
                      <button
                        onClick={() => navigate('/katalog', app.slug)}
                        className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Lihat Halaman Publik"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setTab('app_form', app.id)}
                        className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Edit & Kelola Versi"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setAppToDelete(app)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Hapus Aplikasi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    Tidak ada aplikasi yang cocok dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {appToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">Konfirmasi Penghapusan</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Apakah Anda yakin ingin menghapus aplikasi <strong>"{appToDelete.name}"</strong>? Seluruh riwayat versi dan berkas fisik APK di Cloudflare R2 akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                onClick={() => setAppToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Batal
              </button>

              <button
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 shadow-sm"
              >
                {isDeleting ? 'Menghapus...' : 'Ya, Hapus Permanen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Users, RefreshCw, Trash2, MessageCircle, Search, Mail, MapPin } from 'lucide-react';
import { AppDownloader } from '../../types';
import { api } from '../../lib/api';

const formatWaNumber = (raw: string): string => {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('62')) return digits;
  return '62' + digits;
};

export const AdminDownloaders: React.FC = () => {
  const [downloaders, setDownloaders] = useState<AppDownloader[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchDownloaders = async () => {
    setLoading(true);
    try {
      const data = await api.getAdminDownloaders();
      setDownloaders(data);
    } catch (err) {
      console.error('Failed to load downloaders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDownloaders();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus data pengunduh ini?')) return;
    try {
      await api.deleteDownloader(id);
      await fetchDownloaders();
    } catch (err: any) {
      alert(err.message || 'Gagal menghapus data pengunduh.');
    }
  };

  const filtered = downloaders.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.full_name.toLowerCase().includes(q) ||
      item.whatsapp.toLowerCase().includes(q) ||
      item.city.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.app_name.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Data Pengunduh APK
        </h1>

        <button
          onClick={fetchDownloaders}
          className="p-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 transition-colors w-fit"
          title="Refresh Data"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Search Bar & Count */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nama, WA, kota, Gmail, atau aplikasi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-slate-500">
          <Users className="w-4 h-4 text-brand-600" />
          <span>
            Total: <strong className="text-slate-900">{filtered.length}</strong> data
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-xs text-slate-400">Memuat data pengunduh...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Belum ada data pengunduh APK yang tercatat.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4 font-bold">Nama</th>
                  <th className="py-3.5 px-4 font-bold">Nomor WA</th>
                  <th className="py-3.5 px-4 font-bold">Kota</th>
                  <th className="py-3.5 px-4 font-bold">Gmail</th>
                  <th className="py-3.5 px-4 font-bold">Aplikasi</th>
                  <th className="py-3.5 px-4 font-bold">Tanggal</th>
                  <th className="py-3.5 px-4 font-bold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{item.full_name || '-'}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">{item.whatsapp || '-'}</td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {item.city ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {item.city}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {item.email ? (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          {item.email}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      {item.app_name}
                      {item.version_number && (
                        <span className="text-[10px] text-slate-400 font-normal ml-1">v{item.version_number}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(item.downloaded_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {item.whatsapp && (
                          <a
                            href={`https://wa.me/${formatWaNumber(item.whatsapp)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
                            title="Hubungi via WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WA</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Hapus Data"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

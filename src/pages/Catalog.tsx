import React, { useState, useEffect } from 'react';
import { Search, Filter, Layers, RefreshCw, X } from 'lucide-react';
import { Application, UserCategory, PlatformType } from '../types';
import { USER_CATEGORIES, PLATFORMS } from '../lib/constants';
import { api } from '../lib/api';
import { AppCard } from '../components/AppCard';

interface CatalogProps {
  navigate: (path: string, param?: string) => void;
}

export const Catalog: React.FC<CatalogProps> = ({ navigate }) => {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('');

  const fetchCatalog = async () => {
    setLoading(true);
    try {
      const data = await api.getApplications({
        category: selectedCategory || undefined,
        platform: selectedPlatform || undefined,
        search: searchQuery || undefined,
        status: 'published',
      });
      setApps(data);
    } catch (err) {
      console.error('Failed to fetch apps:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, [selectedCategory, selectedPlatform]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCatalog();
  };

  const clearFilters = () => {
    setSelectedCategory('');
    setSelectedPlatform('');
    setSearchQuery('');
  };

  const hasActiveFilters = Boolean(selectedCategory || selectedPlatform || searchQuery);

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Catalog Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <span className="text-xs uppercase font-bold tracking-widest text-brand-600 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
            Katalog Lengkap
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
            Koleksi Aplikasi Keuangan Terarah
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-1.5">
            Jelajahi seluruh daftar perangkat lunak akuntansi, kasir offline, dan pembukuan organisasi.
          </p>
        </div>

        <button
          onClick={() => navigate('/wizard')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-sm transition-all"
        >
          <span>Gunakan Wizard Rekomendasi</span>
        </button>
      </div>

      {/* Filter Bar & Search */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama aplikasi atau kata kunci..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors shadow-sm"
          >
            Cari
          </button>
        </form>

        {/* Filter dropdowns */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold uppercase tracking-wider">
              <Filter className="w-3.5 h-3.5" />
              <span>Filter:</span>
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs font-medium px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 focus:ring-brand-500 focus:border-brand-500"
            >
              <option value="">Semua Kategori</option>
              {USER_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>

            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="text-xs font-medium px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 focus:ring-brand-500 focus:border-brand-500"
            >
              <option value="">Semua Platform</option>
              {PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium ml-2"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>

          <span className="text-xs text-slate-500">
            Menampilkan <strong className="text-slate-800">{apps.length}</strong> aplikasi
          </span>
        </div>
      </div>

      {/* Grid of Apps */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : apps.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {apps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              onSelect={(selected) => navigate('/katalog', selected.slug)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Tidak ada aplikasi yang ditemukan</h3>
          <p className="text-sm text-slate-500">
            Coba sesuaikan kata kunci pencarian atau ubah kriteria filter kategori dan platform.
          </p>
          <button
            onClick={clearFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-brand-50 text-brand-700 hover:bg-brand-100 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Tampilkan Semua Aplikasi</span>
          </button>
        </div>
      )}
    </div>
  );
};

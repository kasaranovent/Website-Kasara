import React, { useState, useEffect } from 'react';
import { Search, Filter, Layers, RefreshCw, X } from 'lucide-react';
import { Application } from '../types';
import { api } from '../lib/api';
import { AppCard } from '../components/AppCard';
import { useLanguage, getUserCategories } from '../lib/i18n';

interface CatalogProps {
  navigate: (path: string, param?: string) => void;
}

const CATALOG_PLATFORMS = [
  { id: 'android-offline', labelId: 'Android', labelEn: 'Android' },
  { id: 'desktop-offline', labelId: 'Windows / Desktop', labelEn: 'Windows / Desktop' },
  { id: 'website', labelId: 'Website', labelEn: 'Website' },
] as const;

export const Catalog: React.FC<CatalogProps> = ({ navigate }) => {
  const { lang, isEn } = useLanguage();
  const userCategories = getUserCategories(lang);
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('');
  const [selectedConnection, setSelectedConnection] = useState<string>('');

  const fetchCatalog = async (overrideSearch?: string) => {
    setLoading(true);
    try {
      const effectiveSearch = overrideSearch !== undefined ? overrideSearch : searchQuery;
      const data = await api.getApplications({
        category: selectedCategory || undefined,
        platform: selectedPlatform || undefined,
        search: effectiveSearch || undefined,
        status: 'published',
      });
      const filtered = data.filter((app) => {
        if (selectedConnection === 'offline') return Boolean(app.is_offline);
        if (selectedConnection === 'online') return Boolean(app.is_online);
        return true;
      });
      setApps(filtered);
    } catch (err) {
      console.error('Failed to fetch apps:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, [selectedCategory, selectedPlatform, selectedConnection]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCatalog();
  };

  const clearFilters = () => {
    const onlySearchActive = !selectedCategory && !selectedPlatform && !selectedConnection && Boolean(searchQuery);
    setSelectedCategory('');
    setSelectedPlatform('');
    setSelectedConnection('');
    setSearchQuery('');
    if (onlySearchActive) {
      fetchCatalog('');
    }
  };

  const hasActiveFilters = Boolean(selectedCategory || selectedPlatform || selectedConnection || searchQuery);

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Catalog Header */}
      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          {isEn ? 'Financial App Catalog' : 'Katalog Aplikasi Keuangan'}
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-1.5">
          {isEn
            ? 'Explore financial applications tailored for personal, business, and organizational needs.'
            : 'Jelajahi berbagai aplikasi keuangan untuk kebutuhan pribadi, usaha, maupun organisasi Anda.'}
        </p>
      </div>

      {/* Filter Bar & Search */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={isEn ? 'Search app name or keyword...' : 'Cari nama aplikasi atau kata kunci...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors shadow-sm"
          >
            {isEn ? 'Search' : 'Cari'}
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
              <option value="">{isEn ? 'All Categories' : 'Semua Kategori'}</option>
              {userCategories.map((c) => (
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
              <option value="">{isEn ? 'All Platforms' : 'Semua Platform'}</option>
              {CATALOG_PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {isEn ? p.labelEn : p.labelId}
                </option>
              ))}
            </select>

            <select
              value={selectedConnection}
              onChange={(e) => setSelectedConnection(e.target.value)}
              className="text-xs font-medium px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 focus:ring-brand-500 focus:border-brand-500"
            >
              <option value="">{isEn ? 'Online & Offline' : 'Online & Offline'}</option>
              <option value="offline">Offline</option>
              <option value="online">Online</option>
            </select>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium ml-2"
              >
                <X className="w-3.5 h-3.5" />
                <span>{isEn ? 'Reset Filters' : 'Reset Filter'}</span>
              </button>
            )}
          </div>

          <span className="text-xs text-slate-500">
            {isEn ? 'Showing' : 'Menampilkan'} <strong className="text-slate-800">{apps.length}</strong>{' '}
            {isEn ? 'applications' : 'aplikasi'}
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
          <h3 className="text-lg font-bold text-slate-900">
            {isEn ? 'No applications found' : 'Tidak ada aplikasi yang ditemukan'}
          </h3>
          <p className="text-sm text-slate-500">
            {isEn
              ? 'Try adjusting your search keywords or changing the category and platform filters.'
              : 'Coba sesuaikan kata kunci pencarian atau ubah kriteria filter kategori dan platform.'}
          </p>
          <button
            onClick={clearFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-brand-50 text-brand-700 hover:bg-brand-100 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isEn ? 'Show All Applications' : 'Tampilkan Semua Aplikasi'}</span>
          </button>
        </div>
      )}
    </div>
  );
};


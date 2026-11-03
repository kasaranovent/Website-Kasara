import React, { useEffect, useState } from 'react';
import { 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  WifiOff, 
  Layers, 
  TrendingUp, 
  Building2, 
  UserCheck, 
  HeartHandshake,
  Download,
  Smartphone,
  ChevronRight
} from 'lucide-react';
import { Application } from '../types';
import { api } from '../lib/api';
import { AppCard } from '../components/AppCard';

interface HomeProps {
  navigate: (path: string, param?: string) => void;
}

export const Home: React.FC<HomeProps> = ({ navigate }) => {
  const [featuredApps, setFeaturedApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadApps = async () => {
      try {
        const apps = await api.getApplications({ status: 'published' });
        setFeaturedApps(apps.slice(0, 4));
      } catch (err) {
        console.error('Failed to load apps:', err);
      } finally {
        setLoading(false);
      }
    };
    loadApps();
  }, []);

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 md:pt-20 pb-16 bg-gradient-to-b from-brand-50/60 via-white to-slate-50 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Pill tag */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100/80 border border-brand-200 text-brand-800 text-xs font-semibold shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              <span>Platform Kurasi & Distribusi Aplikasi Finansial</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
              Bantu Usaha & Organisasi Keluar dari <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600">Kendala Finansial</span>
            </h1>

            {/* Subheading */}
            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Terinspirasi dari gagasan rekonstruksi Marshall Plan. Kami menyediakan katalog aplikasi 
              keuangan tepat guna untuk pribadi, UMKM, toko kelontong, kuliner, hingga yayasan sosial.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <button
                onClick={() => navigate('/wizard')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl text-base font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-lg shadow-brand-600/30 hover:shadow-xl transition-all active:scale-98"
              >
                <span>Buat Aplikasi Keuangan</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => navigate('/katalog')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-base font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 shadow-sm transition-all"
              >
                <Layers className="w-4 h-4 text-slate-500" />
                <span>Lihat Katalog Aplikasi</span>
              </button>
            </div>

            {/* Quick Guarantees */}
            <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-slate-600">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Opsi 100% Offline Tanpa Internet</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Tanpa Langganan Rumit</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Format APK & Desktop Siap Unduh</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bagaimana Mashall Plan Bekerja */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs uppercase font-bold tracking-widest text-brand-600 mb-2">Alur Mudah</h2>
          <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">Bagaimana Platform Bekerja</h3>
          <p className="mt-3 text-slate-600">
            Dapatkan aplikasi yang sesuai hanya dalam tiga langkah sederhana tanpa spekulasi software yang salah.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="relative bg-white p-8 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold text-lg mb-6 border border-brand-100">
              01
            </div>
            <h4 className="text-xl font-bold text-slate-900 mb-3">Tentukan Kebutuhan</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Gunakan wizard pemilihan untuk menentukan apakah Anda entitas pribadi, UMKM toko retail, usaha kuliner semi-manufaktur, atau yayasan non-profit.
            </p>
          </div>

          <div className="relative bg-white p-8 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg mb-6 border border-indigo-100">
              02
            </div>
            <h4 className="text-xl font-bold text-slate-900 mb-3">Pilih Platform Target</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Tentukan apakah Anda butuh aplikasi Android (.APK) yang mandiri offline, desktop Windows untuk kasir meja, atau web berbasis cloud.
            </p>
          </div>

          <div className="relative bg-white p-8 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg mb-6 border border-emerald-100">
              03
            </div>
            <h4 className="text-xl font-bold text-slate-900 mb-3">Unduh & Mulai Kelola</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Dapatkan paket instalasi lengkap beserta catatan rilis dan verifikasi checksum SHA-256 untuk memastikan keutuhan file.
            </p>
          </div>
        </div>
      </section>

      {/* Keunggulan Platform */}
      <section className="bg-slate-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs uppercase font-bold tracking-widest text-brand-400">Keunggulan Utama</span>
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-snug">
                Didesain Spesifik untuk Menjawab Kendala Riil di Lapangan
              </h3>
              <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
                Banyak pelaku UMKM dan organisasi kesulitan keuangan bukan karena ketiadaan pendapatan, melainkan karena pembukuan yang kabur, sistem yang terlalu mahal, atau aplikasi yang mensyaratkan koneksi internet konstan.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => navigate('/tentang')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-brand-400 hover:text-brand-300"
                >
                  <span>Pelajari Filosofi Mashall Plan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80">
                <div className="p-3 bg-brand-500/10 rounded-xl text-brand-400 w-fit mb-4">
                  <WifiOff className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg text-white mb-2">Mandiri Tanpa Internet</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Aplikasi offline menyimpan seluruh catatan kasir dan pembukuan di memori perangkat lokal. Usaha tetap lancar tanpa biaya kuota.
                </p>
              </div>

              <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80">
                <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 w-fit mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg text-white mb-2">Keamanan & Integritas</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Setiap APK yang diunggah diverifikasi tanda tangan checksum SHA-256 untuk menjamin integritas paket aplikasi tanpa rekayasa.
                </p>
              </div>

              <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80">
                <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400 w-fit mb-4">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg text-white mb-2">Kalkulasi HPP & Arus Kas</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Dari kalkulasi resep kuliner semi-manufaktur hingga pemisahan dana donasi yayasan, logika akuntansi disesuaikan secara presisi.
                </p>
              </div>

              <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80">
                <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 w-fit mb-4">
                  <Layers className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg text-white mb-2">Cloudflare Infrastructure</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Didukung penyimpanan Cloudflare R2 yang cepat dan handal dengan latensi global terendah untuk kecepatan unduhan maksimal.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Daftar Aplikasi Terbaru */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-xs uppercase font-bold tracking-widest text-brand-600 mb-2">Pilihan Unggulan</h2>
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">Aplikasi Terbaru & Terverifikasi</h3>
          </div>
          <button
            onClick={() => navigate('/katalog')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 group"
          >
            <span>Buka Semua Katalog ({featuredApps.length}+)</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="h-64 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : featuredApps.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredApps.map((app) => (
              <AppCard
                key={app.id}
                app={app}
                onSelect={(selected) => navigate('/katalog', selected.slug)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <p className="text-slate-500 text-sm">Belum ada aplikasi yang dipublikasikan.</p>
          </div>
        )}
      </section>

      {/* CTA Box */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-700 p-8 sm:p-14 text-white overflow-hidden shadow-2xl">
          <div className="relative z-10 max-w-2xl space-y-4">
            <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Belum Menemukan Aplikasi yang Tepat?
            </h3>
            <p className="text-brand-100 text-sm sm:text-base leading-relaxed">
              Mulai wizard pemilihan bertahap kami sekarang. Kami akan mencocokkan arsitektur aplikasi sesuai bentuk badan usaha, alur stok, dan platform yang Anda butuhkan.
            </p>
            <div className="pt-4 flex flex-wrap gap-4">
              <button
                onClick={() => navigate('/wizard')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-slate-900 bg-white hover:bg-slate-100 shadow-md transition-all active:scale-95"
              >
                <span>Mulai Buat / Pilih Aplikasi</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('/kontak')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white bg-brand-800/60 hover:bg-brand-800/80 border border-brand-400/30 transition-all"
              >
                <span>Konsultasi Khusus</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

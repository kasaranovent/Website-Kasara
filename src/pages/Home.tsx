import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  WifiOff,
  Layers,
  TrendingUp,
  ChevronRight
} from 'lucide-react';
import { Application } from '../types';
import { api } from '../lib/api';
import { AppCard } from '../components/AppCard';
import { useLanguage } from '../lib/i18n';

interface HomeProps {
  navigate: (path: string, param?: string) => void;
}

export const Home: React.FC<HomeProps> = ({ navigate }) => {
  const { isEn } = useLanguage();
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
            {/* Main Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
              {isEn ? (
                <>
                  Helping Businesses & Organizations Overcome{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600">
                    Financial Challenges
                  </span>
                </>
              ) : (
                <>
                  Bantu Usaha & Organisasi Keluar dari{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600">
                    Kendala Finansial
                  </span>
                </>
              )}
            </h1>

            {/* Subheading */}
            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto">
              {isEn ? (
                <>
                  <strong>Kasara</strong> provides a curated catalog of practical financial apps and a guided selection
                  tool for individuals, MSMEs, retail shops, culinary businesses, and social foundations.
                </>
              ) : (
                <>
                  <strong>Kasara</strong> menyediakan katalog aplikasi keuangan tepat guna dan panduan pemilihan
                  terarah untuk pribadi, UMKM, toko kelontong, kuliner, hingga yayasan sosial.
                </>
              )}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <button
                onClick={() => navigate('/wizard')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl text-base font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-lg shadow-brand-600/30 hover:shadow-xl transition-all active:scale-98"
              >
                <span>{isEn ? 'Find Finance App' : 'Pilih Aplikasi Keuangan'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => navigate('/katalog')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-base font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 shadow-sm transition-all"
              >
                <Layers className="w-4 h-4 text-slate-500" />
                <span>{isEn ? 'Browse App Catalog' : 'Lihat Katalog Aplikasi'}</span>
              </button>
            </div>

            {/* Quick Guarantees */}
            <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-slate-600">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{isEn ? '100% Offline Option Available' : 'Opsi 100% Offline Tanpa Internet'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{isEn ? 'No Complicated Subscriptions' : 'Tanpa Langganan Rumit'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{isEn ? 'Ready-to-Download APK & Desktop' : 'Format APK & Desktop Siap Unduh'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bagaimana Kasara Bekerja */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {isEn ? 'How to Get Apps on Kasara' : 'Cara Mendapatkan Aplikasi di Kasara'}
          </h3>
          <p className="mt-3 text-slate-600">
            {isEn
              ? 'Find the application that fits your needs in three simple steps.'
              : 'Temukan aplikasi yang sesuai dengan kebutuhan Anda melalui tiga langkah mudah.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="relative bg-white p-8 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold text-lg mb-6 border border-brand-100">
              01
            </div>
            <h4 className="text-xl font-bold text-slate-900 mb-3">
              {isEn ? 'Choose Your Needs' : 'Pilih Kebutuhan Anda'}
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isEn
                ? 'Select the type of financial management you need, from personal finance, retail shops, culinary businesses, to foundations and organizations.'
                : 'Pilih jenis pengelolaan keuangan yang sesuai dengan kebutuhan Anda, mulai dari keuangan pribadi, toko, usaha kuliner, hingga yayasan dan organisasi.'}
            </p>
          </div>

          <div className="relative bg-white p-8 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg mb-6 border border-indigo-100">
              02
            </div>
            <h4 className="text-xl font-bold text-slate-900 mb-3">
              {isEn ? 'Pick Your App Type' : 'Pilih Jenis Aplikasi'}
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isEn
                ? 'Decide how you want to use it—on Android, computer, or website. Choose between online apps or apps that work without internet.'
                : 'Tentukan aplikasi yang ingin digunakan, baik melalui Android, komputer, maupun website. Pilih aplikasi yang dapat digunakan secara online atau tanpa internet.'}
            </p>
          </div>

          <div className="relative bg-white p-8 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg mb-6 border border-emerald-100">
              03
            </div>
            <h4 className="text-xl font-bold text-slate-900 mb-3">
              {isEn ? 'Download & Start Using' : 'Unduh & Gunakan Aplikasi'}
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isEn
                ? 'Download or access your chosen app. Follow the simple guide and start managing your finances with ease.'
                : 'Unduh atau akses aplikasi pilihan Anda. Ikuti petunjuk penggunaan dan mulai kelola keuangan dengan lebih mudah.'}
            </p>
          </div>
        </div>
      </section>

      {/* Keunggulan Platform */}
      <section className="bg-slate-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs uppercase font-bold tracking-widest text-brand-400">
                {isEn ? 'Key Advantages' : 'Keunggulan Utama'}
              </span>
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-snug">
                {isEn
                  ? 'Simpler Finance Management, Tailored to Your Needs'
                  : 'Urusan Keuangan Lebih Mudah, Sesuai Kebutuhan Anda'}
              </h3>
              <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
                {isEn
                  ? 'Every person and organization has different financial needs. Kasara helps you find the right financial app so recording, managing, and reporting become much easier.'
                  : 'Setiap orang dan organisasi memiliki kebutuhan keuangan yang berbeda. Kasara membantu Anda mendapatkan aplikasi keuangan yang sesuai, sehingga pencatatan, pengelolaan, dan penyusunan laporan menjadi lebih mudah.'}
              </p>
              <div className="pt-2">
                <button
                  onClick={() => navigate('/tentang')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-brand-400 hover:text-brand-300"
                >
                  <span>{isEn ? 'Learn the Kasara Philosophy' : 'Pelajari Filosofi Kasara'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80">
                <div className="p-3 bg-brand-500/10 rounded-xl text-brand-400 w-fit mb-4">
                  <WifiOff className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg text-white mb-2">
                  {isEn ? 'Works Without Internet' : 'Bisa Digunakan Tanpa Internet'}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isEn
                    ? 'Record and manage your finances anytime, even without an internet connection.'
                    : 'Catat dan kelola keuangan kapan saja, bahkan tanpa koneksi internet.'}
                </p>
              </div>

              <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80">
                <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 w-fit mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg text-white mb-2">
                  {isEn ? 'Verified Applications' : 'Aplikasi Terverifikasi'}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isEn
                    ? 'Application files are checked to help ensure their authenticity and safety.'
                    : 'File aplikasi diperiksa untuk membantu memastikan keaslian dan keamanannya.'}
                </p>
              </div>

              <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80">
                <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400 w-fit mb-4">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg text-white mb-2">
                  {isEn ? 'Easier Calculations' : 'Perhitungan Lebih Mudah'}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isEn
                    ? 'Helps calculate costs, record transactions, and monitor cash flow.'
                    : 'Bantu menghitung biaya, mencatat transaksi, dan memantau arus kas.'}
                </p>
              </div>

              <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80">
                <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 w-fit mb-4">
                  <Layers className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg text-white mb-2">
                  {isEn ? 'Easy App Downloads' : 'Unduh Aplikasi dengan Mudah'}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isEn
                    ? 'Applications are hosted on reliable digital storage for smooth downloads.'
                    : 'Aplikasi tersedia melalui penyimpanan digital yang mendukung proses pengunduhan.'}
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
            <h2 className="text-xs uppercase font-bold tracking-widest text-brand-600 mb-2">
              {isEn ? 'Featured Picks' : 'Pilihan Unggulan'}
            </h2>
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {isEn ? 'Latest & Verified Applications' : 'Aplikasi Terbaru & Terverifikasi'}
            </h3>
          </div>
          <button
            onClick={() => navigate('/katalog')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 group"
          >
            <span>
              {isEn
                ? `View Full Catalog (${featuredApps.length}+)`
                : `Buka Semua Katalog (${featuredApps.length}+)`}
            </span>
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
            <p className="text-slate-500 text-sm">
              {isEn ? 'No applications have been published yet.' : 'Belum ada aplikasi yang dipublikasikan.'}
            </p>
          </div>
        )}
      </section>
    </div>
  );
};


import React from 'react';
import { ShieldCheck, Target, Compass, HeartHandshake, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

interface AboutProps {
  navigate: (path: string) => void;
}

export const About: React.FC<AboutProps> = ({ navigate }) => {
  return (
    <div className="py-12 sm:py-16 space-y-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="text-center space-y-4">
        <span className="text-xs uppercase font-bold tracking-widest text-brand-600 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
          Tentang Platform
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          Filosofi & Misi Mashall Plan
        </h1>
        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Membangun fondasi kemandirian finansial bagi mereka yang membutuhkan sistem pembukuan terarah dan terjangkau.
        </p>
      </div>

      {/* Apa itu Mashall Plan */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-8 sm:p-12 shadow-sm space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          Apa itu Mashall Plan?
        </h2>
        <div className="prose prose-slate text-slate-600 leading-relaxed space-y-4 text-sm sm:text-base">
          <p>
            <strong>Mashall Plan</strong> adalah platform pusat kurasi, penyediaan, pemilihan, dan distribusi perangkat lunak keuangan mandiri. Platform ini lahir untuk menjawab tantangan riil yang dihadapi oleh individu, usahawan mikro, pedagang kecil, pengelola kedai kuliner, hingga yayasan nirlaba dalam mencatat dan mengendalikan perputaran uang mereka.
          </p>
          <p>
            Banyak perangkat lunak akuntansi modern di pasaran dirancang dengan model berlangganan bulanan mahal, memerlukan koneksi internet konstan, atau memiliki alur akuntansi rumit yang justru membebani para pelaku usaha kecil. Mashall Plan hadir dengan pendekatan berbeda: menyediakan aplikasi yang tepat sasaran, modular, dapat beroperasi secara penuh tanpa internet (offline-first), dan bebas dari biaya tersembunyi.
          </p>
        </div>
      </section>

      {/* Filosofi Nama & Sejarah */}
      <section className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-8 sm:p-12 space-y-6 shadow-xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold border border-brand-400/30">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Gagasan Rekonstruksi Ekonomi</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Filosofi di Balik Nama "Mashall Plan"
        </h2>
        <div className="text-slate-300 text-sm sm:text-base leading-relaxed space-y-4">
          <p>
            Dalam sejarah abad ke-20, inisiatif <em>Marshall Plan</em> (European Recovery Program) dikenal sebagai program bantuan komprehensif yang dirancang untuk memulihkan kapasitas produksi, memperkuat ketahanan ekonomi, dan membangun kembali kemandirian negara-negara yang mengalami kehancuran pasca-konflik.
          </p>
          <p>
            Mengadopsi intisari semangat tersebut, <strong>Mashall Plan</strong> kami adaptasi sebagai inisiatif pemberdayaan teknologi keuangan. Tujuannya adalah memberikan "alat bantu rekonstruksi" bagi para usahawan dan organisasi yang tengah mengalami kesulitan tata kelola keuangan—agar mereka mampu memetakan arus kas, mencegah kebocoran modal, dan kembali bangkit secara mandiri.
          </p>
        </div>
      </section>

      {/* Visi dan Misi */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Visi Kami</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Menjadi platform rujukan terpercaya dalam penyediaan teknologi keuangan yang inklusif, dapat diakses oleh semua lapisan pelaku usaha dan organisasi sosial tanpa diskriminasi infrastruktur.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Misi Kami</h3>
          <ul className="text-sm text-slate-600 space-y-2.5">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Menyediakan katalog aplikasi keuangan yang terverifikasi dan aman dari rekayasa kode.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Menghadirkan opsi aplikasi offline-ready tanpa ketergantungan paket internet.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Membimbing pengguna memilih perangkat lunak yang sesuai dengan alur bisnis riil melalui sistem wizard interaktif.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Komitmen Kami */}
      <section className="bg-brand-50/60 rounded-2xl border border-brand-200/80 p-8 sm:p-10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Komitmen Pengelolaan Transparan</h3>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">
          Kami menjamin seluruh file APK dan aplikasi yang didistribusikan melalui Mashall Plan diverifikasi secara berkala dengan hash SHA-256 yang transparan. Pengguna selalu diberikan kebebasan penuh atas data mereka tanpa penguncian vendor (vendor lock-in).
        </p>
        <div className="pt-2">
          <button
            onClick={() => navigate('/wizard')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-brand-600 hover:bg-brand-700 transition-colors shadow-sm"
          >
            <span>Cari Aplikasi Sesuai Kebutuhan Anda</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};

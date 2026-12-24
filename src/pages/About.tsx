import React from 'react';
import { Target, Compass, CheckCircle2 } from 'lucide-react';

interface AboutProps {
  navigate: (path: string) => void;
}

export const About: React.FC<AboutProps> = () => {
  return (
    <div className="py-12 sm:py-16 space-y-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          Filosofi Kasara
        </h1>
        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Membantu setiap orang menemukan aplikasi keuangan yang tepat untuk kebutuhan mereka.
        </p>
      </div>

      {/* Apa itu Kasara */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-8 sm:p-12 shadow-sm space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          Apa itu Kasara?
        </h2>
        <div className="prose prose-slate text-slate-600 leading-relaxed space-y-4 text-sm sm:text-base">
          <p>
            <strong>Kasara</strong> adalah platform penyedia dan distribusi berbagai aplikasi keuangan yang dirancang untuk membantu individu, pelaku usaha, dan organisasi dalam mengelola keuangan mereka. Kami menyediakan beragam pilihan aplikasi yang dapat disesuaikan dengan kebutuhan pengguna, mulai dari keuangan pribadi, usaha kecil, toko, hingga yayasan dan organisasi sosial.
          </p>
          <p>
            Setiap orang memiliki kebutuhan dan cara kerja yang berbeda. Karena itu, Kasara hadir untuk memudahkan pengguna menemukan aplikasi yang sesuai, baik yang dapat digunakan tanpa internet maupun melalui internet. Kami ingin membuat teknologi keuangan lebih mudah dijangkau, praktis digunakan, dan sesuai dengan kebutuhan masing-masing pengguna.
          </p>
        </div>
      </section>

      {/* Filosofi Nama & Makna */}
      <section className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-8 sm:p-12 space-y-6 shadow-xl">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Filosofi di Balik Nama "Kasara"
        </h2>
        <div className="text-slate-300 text-sm sm:text-base leading-relaxed space-y-4">
          <p>
            Nama <strong>Kasara</strong> mencerminkan semangat kemandirian keuangan. Nama ini terinspirasi dari kata <em>Kas</em> yang berkaitan dengan pengelolaan keuangan, serta <em>Aksara</em> serta <em>Arahan</em> yang menggambarkan pencatatan dan panduan.
          </p>
          <p>
            Melalui Kasara, kami ingin memudahkan setiap orang menemukan aplikasi keuangan yang sesuai dengan kebutuhannya. Kami percaya bahwa pengelolaan keuangan yang baik seharusnya dapat dijangkau oleh siapa saja, baik individu, pelaku usaha, maupun organisasi.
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
            Menjadi platform terpercaya yang memudahkan siapa saja mendapatkan aplikasi keuangan sesuai kebutuhan, baik untuk penggunaan pribadi, usaha, maupun organisasi.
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
              <span>Menyediakan berbagai pilihan aplikasi keuangan yang aman dan sesuai dengan kebutuhan pengguna.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Menghadirkan aplikasi yang dapat digunakan secara online maupun tanpa internet.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Membantu pengguna menemukan aplikasi yang tepat melalui proses pemilihan yang mudah dan praktis.</span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
};


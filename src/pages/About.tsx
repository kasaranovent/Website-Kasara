import React from 'react';
import { Target, Compass, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../lib/i18n';

interface AboutProps {
  navigate: (path: string) => void;
}

export const About: React.FC<AboutProps> = () => {
  const { isEn } = useLanguage();

  return (
    <div className="py-12 sm:py-16 space-y-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          {isEn ? 'The Kasara Philosophy' : 'Filosofi Kasara'}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          {isEn
            ? 'Helping everyone find the right financial application for their needs.'
            : 'Membantu setiap orang menemukan aplikasi keuangan yang tepat untuk kebutuhan mereka.'}
        </p>
      </div>

      {/* Apa itu Kasara */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-8 sm:p-12 shadow-sm space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          {isEn ? 'What is Kasara?' : 'Apa itu Kasara?'}
        </h2>
        <div className="prose prose-slate text-slate-600 leading-relaxed space-y-4 text-sm sm:text-base">
          {isEn ? (
            <>
              <p>
                <strong>Kasara</strong> is a platform providing and distributing financial applications designed to help individuals, businesses, and organizations manage their finances. We offer a variety of applications tailored to user needs, from personal finance, small shops, and MSMEs, to foundations and social organizations.
              </p>
              <p>
                Everyone has different needs and workflows. That is why Kasara makes it easy to discover the right app—whether offline without internet or online. We aim to make financial technology more accessible, practical, and suited to each user.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>Kasara</strong> adalah platform penyedia dan distribusi berbagai aplikasi keuangan yang dirancang untuk membantu individu, pelaku usaha, dan organisasi dalam mengelola keuangan mereka. Kami menyediakan beragam pilihan aplikasi yang dapat disesuaikan dengan kebutuhan pengguna, mulai dari keuangan pribadi, usaha kecil, toko, hingga yayasan dan organisasi sosial.
              </p>
              <p>
                Setiap orang memiliki kebutuhan dan cara kerja yang berbeda. Karena itu, Kasara hadir untuk memudahkan pengguna menemukan aplikasi yang sesuai, baik yang dapat digunakan tanpa internet maupun melalui internet. Kami ingin membuat teknologi keuangan lebih mudah dijangkau, praktis digunakan, dan sesuai dengan kebutuhan masing-masing pengguna.
              </p>
            </>
          )}
        </div>
      </section>

      {/* Filosofi Nama & Makna */}
      <section className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-8 sm:p-12 space-y-6 shadow-xl">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {isEn ? 'The Meaning Behind "Kasara"' : 'Filosofi di Balik Nama "Kasara"'}
        </h2>
        <div className="text-slate-300 text-sm sm:text-base leading-relaxed space-y-4">
          {isEn ? (
            <>
              <p>
                The name <strong>Kasara</strong> reflects the spirit of financial independence. It is inspired by <em>Kas</em> (cash & financial management), together with <em>Aksara</em> (records) and <em>Arahan</em> (guidance).
              </p>
              <p>
                Through Kasara, we want to make it effortless for anyone to find a financial application that truly fits their needs. We believe good financial management should be accessible to everyone—individuals, entrepreneurs, and organizations alike.
              </p>
            </>
          ) : (
            <>
              <p>
                Nama <strong>Kasara</strong> mencerminkan semangat kemandirian keuangan. Nama ini terinspirasi dari kata <em>Kas</em> yang berkaitan dengan pengelolaan keuangan, serta <em>Aksara</em> serta <em>Arahan</em> yang menggambarkan pencatatan dan panduan.
              </p>
              <p>
                Melalui Kasara, kami ingin memudahkan setiap orang menemukan aplikasi keuangan yang sesuai dengan kebutuhannya. Kami percaya bahwa pengelolaan keuangan yang baik seharusnya dapat dijangkau oleh siapa saja, baik individu, pelaku usaha, maupun organisasi.
              </p>
            </>
          )}
        </div>
      </section>

      {/* Visi dan Misi */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">{isEn ? 'Our Vision' : 'Visi Kami'}</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isEn
              ? 'To become a trusted platform that makes it easy for anyone to obtain financial applications suited to their needs, whether for personal, business, or organizational use.'
              : 'Menjadi platform terpercaya yang memudahkan siapa saja mendapatkan aplikasi keuangan sesuai kebutuhan, baik untuk penggunaan pribadi, usaha, maupun organisasi.'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">{isEn ? 'Our Mission' : 'Misi Kami'}</h3>
          <ul className="text-sm text-slate-600 space-y-2.5">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                {isEn
                  ? 'Provide a wide range of safe and reliable financial applications tailored to user needs.'
                  : 'Menyediakan berbagai pilihan aplikasi keuangan yang aman dan sesuai dengan kebutuhan pengguna.'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                {isEn
                  ? 'Deliver applications that work seamlessly both online and completely offline.'
                  : 'Menghadirkan aplikasi yang dapat digunakan secara online maupun tanpa internet.'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                {isEn
                  ? 'Help users find the right application through a simple and practical selection guide.'
                  : 'Membantu pengguna menemukan aplikasi yang tepat melalui proses pemilihan yang mudah dan praktis.'}
              </span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
};


import React from 'react';
import { Sparkles } from 'lucide-react';

interface FooterProps {
  navigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Identity */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center">
              <img
                src="/kasara-logo-light.png"
                alt="Kasara — Kemandirian Keuangan"
                className="h-11 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Platform penyedia dan distribusi berbagai aplikasi keuangan untuk individu, UMKM, pelaku usaha, dan organisasi. Temukan aplikasi yang sesuai dengan kebutuhan Anda, baik untuk penggunaan online maupun tanpa internet.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Navigasi</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => { navigate('/'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  Beranda
                </button>
              </li>
              <li>
                <button onClick={() => { navigate('/tentang'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  Tentang Kami
                </button>
              </li>
              <li>
                <button onClick={() => { navigate('/wizard'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors text-brand-400 font-medium">
                  Pilih Aplikasi Keuangan
                </button>
              </li>
              <li>
                <button onClick={() => { navigate('/katalog'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  Katalog Aplikasi
                </button>
              </li>
              <li>
                <button onClick={() => { navigate('/kontak'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  Hubungi Kami
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Platform Ethics */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Prinsip Kasara</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Kami percaya setiap orang berhak mendapatkan akses terhadap aplikasi keuangan yang sesuai dengan kebutuhan, mudah digunakan, dan dapat diandalkan.
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-1">
            <span>© {new Date().getFullYear()} Kasara. Hak Cipta Dilindungi.</span>
          </div>
          <div className="flex items-center gap-2">
            <span>Dirancang untuk kemandirian ekonomi & usaha</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </div>
        </div>
      </div>
    </footer>
  );
};


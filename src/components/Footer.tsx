import React from 'react';
import { ShieldCheck, Heart, Sparkles, ExternalLink } from 'lucide-react';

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
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center text-white font-black text-lg shadow-md shadow-brand-500/20">
                M
              </div>
              <span className="text-xl font-bold text-white tracking-tight">Mashall Plan</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Platform pusat penyedia, kurasi, dan distribusi aplikasi pengelolaan keuangan terpadu. 
              Membantu usahawan, individu, UMKM, dan yayasan keluar dari kendala pembukuan melalui solusi 
              perangkat lunak yang mandiri, aman, dan tepat guna.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400 pt-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Infrastruktur Cloudflare Pages • D1 Database • R2 Storage</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Navigasi</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => { navigate('/'); window.scrollTo(0,0); }} className="hover:text-white transition-colors">
                  Beranda
                </button>
              </li>
              <li>
                <button onClick={() => { navigate('/tentang'); window.scrollTo(0,0); }} className="hover:text-white transition-colors">
                  Tentang Kami
                </button>
              </li>
              <li>
                <button onClick={() => { navigate('/wizard'); window.scrollTo(0,0); }} className="hover:text-white transition-colors text-brand-400 font-medium">
                  Buat / Pilih Aplikasi Keuangan
                </button>
              </li>
              <li>
                <button onClick={() => { navigate('/katalog'); window.scrollTo(0,0); }} className="hover:text-white transition-colors">
                  Katalog Semua Aplikasi
                </button>
              </li>
              <li>
                <button onClick={() => { navigate('/kontak'); window.scrollTo(0,0); }} className="hover:text-white transition-colors">
                  Hubungi Kami
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Platform Ethics */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Prinsip Platform</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Terinspirasi dari semangat rekonstruksi ekonomi bersejarah: memberi bantuan nyata dan terstruktur bagi entitas yang sedang kesulitan mengelola keuangan.
            </p>
            <div className="space-y-2">
              <button
                onClick={() => navigate('/admin')}
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-brand-300 transition-colors"
              >
                <span>Portal Pengelola (Admin)</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-1">
            <span>© {new Date().getFullYear()} Mashall Plan. Hak Cipta Dilindungi.</span>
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

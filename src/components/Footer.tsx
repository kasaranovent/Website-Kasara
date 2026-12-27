import React from 'react';
import { Sparkles, Mail, MessageCircle } from 'lucide-react';
import { useLanguage } from '../lib/i18n';

interface FooterProps {
  navigate: (path: string) => void;
}

const FOOTER_SOCIALS = [
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/channel/UCN3OsXicq6x2SSvo7--oAaQ',
    icon: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    href: 'https://web.facebook.com/profile.php?id=61597850707141',
    icon: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M22.675 0h-21.35C.597 0 0 .597 0 1.326v21.348C0 23.403.597 24 1.326 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.597 1.323-1.326V1.326C24 .597 23.403 0 22.675 0z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/kasara.novent/',
    icon: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
      </svg>
    ),
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@kasara_novent?lang=id-ID',
    icon: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
      </svg>
    ),
  },
];

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  const { isEn } = useLanguage();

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
              {isEn
                ? 'A curated platform providing and distributing financial applications for individuals, MSMEs, businesses, and organizations. Find the right app for your needs, both online and offline.'
                : 'Platform penyedia dan distribusi berbagai aplikasi keuangan untuk individu, UMKM, pelaku usaha, dan organisasi. Temukan aplikasi yang sesuai dengan kebutuhan Anda, baik untuk penggunaan online maupun tanpa internet.'}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="https://wa.me/6282311526160"
                target="_blank"
                rel="noopener noreferrer"
                title="WhatsApp Kasara"
                aria-label="WhatsApp Kasara"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 hover:bg-emerald-600 hover:text-white hover:border-emerald-500 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href="mailto:kasara.novent@gmail.com"
                title="Gmail Kasara"
                aria-label="Gmail Kasara"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 text-brand-400 hover:bg-brand-600 hover:text-white hover:border-brand-500 transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
              {FOOTER_SOCIALS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={social.name}
                  aria-label={social.name}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white hover:border-slate-500 transition-colors"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              {isEn ? 'Navigation' : 'Navigasi'}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => { navigate('/'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  {isEn ? 'Home' : 'Beranda'}
                </button>
              </li>
              <li>
                <button onClick={() => { navigate('/tentang'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  {isEn ? 'About Us' : 'Tentang Kami'}
                </button>
              </li>
              <li>
                <button onClick={() => { navigate('/wizard'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors text-brand-400 font-medium">
                  {isEn ? 'Find Finance App' : 'Pilih Aplikasi Keuangan'}
                </button>
              </li>
              <li>
                <button onClick={() => { navigate('/katalog'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  {isEn ? 'App Catalog' : 'Katalog Aplikasi'}
                </button>
              </li>
              <li>
                <button onClick={() => { navigate('/kontak'); window.scrollTo(0, 0); }} className="hover:text-white transition-colors">
                  {isEn ? 'Contact Us' : 'Hubungi Kami'}
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Platform Ethics */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              {isEn ? 'Kasara Principles' : 'Prinsip Kasara'}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              {isEn
                ? 'We believe everyone deserves access to financial applications that fit their needs, are easy to use, and can be relied on.'
                : 'Kami percaya setiap orang berhak mendapatkan akses terhadap aplikasi keuangan yang sesuai dengan kebutuhan, mudah digunakan, dan dapat diandalkan.'}
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-1">
            <span>
              {isEn
                ? `© ${new Date().getFullYear()} Kasara. All Rights Reserved.`
                : `© ${new Date().getFullYear()} Kasara. Hak Cipta Dilindungi.`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span>
              {isEn
                ? 'Designed for financial & business independence'
                : 'Dirancang untuk kemandirian ekonomi & usaha'}
            </span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </div>
        </div>
      </div>
    </footer>
  );
};


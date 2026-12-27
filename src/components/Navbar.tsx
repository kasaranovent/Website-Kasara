import React, { useState } from 'react';
import { Menu, X, ArrowRight, Layers, Home, Info, Wrench, PhoneCall, Globe } from 'lucide-react';
import { useLanguage } from '../lib/i18n';

interface NavbarProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, navigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang, setLang, isEn } = useLanguage();

  const navLinks = [
    { label: isEn ? 'Home' : 'Beranda', path: '/', icon: Home },
    { label: isEn ? 'About Us' : 'Tentang Kami', path: '/tentang', icon: Info },
    { label: isEn ? 'Find Finance App' : 'Pilih Aplikasi Keuangan', path: '/wizard', icon: Wrench, highlight: true },
    { label: isEn ? 'App Catalog' : 'Katalog Aplikasi', path: '/katalog', icon: Layers },
    { label: isEn ? 'Contact Us' : 'Hubungi Kami', path: '/kontak', icon: PhoneCall },
  ];

  const handleNav = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo Brand */}
          <button
            onClick={() => handleNav('/')}
            className="flex items-center group focus:outline-none"
            aria-label="Kasara Beranda"
          >
            <img
              src="/kasara-logo.png"
              alt="Kasara — Kemandirian Keuangan"
              className="h-11 sm:h-12 w-auto object-contain group-hover:opacity-90 transition-opacity"
            />
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {navLinks.map((link) => {
              const isActive = currentPath === link.path;
              if (link.highlight) {
                return (
                  <button
                    key={link.path}
                    onClick={() => handleNav(link.path)}
                    className="ml-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-600/25 transition-all hover:shadow-lg active:scale-95"
                  >
                    <Wrench className="w-4 h-4" />
                    <span>{link.label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                );
              }

              return (
                <button
                  key={link.path}
                  onClick={() => handleNav(link.path)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${isActive
                      ? 'text-brand-600 bg-brand-50/80 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                    }`}
                >
                  {link.label}
                </button>
              );
            })}

            {/* Language Switcher (ID / EN) */}
            <div
              className="ml-2 inline-flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200/80"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1" />
              <button
                type="button"
                onClick={() => setLang('id')}
                className={`px-2 py-1 rounded-lg text-xs font-bold transition-colors ${
                  lang === 'id'
                    ? 'bg-white text-brand-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-1 rounded-lg text-xs font-bold transition-colors ${
                  lang === 'en'
                    ? 'bg-white text-brand-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                EN
              </button>
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <div
              className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200/80"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setLang('id')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
                  lang === 'id' ? 'bg-white text-brand-700 shadow-2xs' : 'text-slate-500'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
                  lang === 'en' ? 'bg-white text-brand-700 shadow-2xs' : 'text-slate-500'
                }`}
              >
                EN
              </button>
            </div>
            <button
              onClick={() => handleNav('/wizard')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-sm"
            >
              {isEn ? 'Find App' : 'Pilih Aplikasi'}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-6 space-y-1.5 shadow-xl">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = currentPath === link.path;
            return (
              <button
                key={link.path}
                onClick={() => handleNav(link.path)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${isActive
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-slate-500" />
                  <span>{link.label}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};


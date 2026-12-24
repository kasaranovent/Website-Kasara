import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Layers, 
  PlusCircle, 
  Mail, 
  Users,
  Settings, 
  LogOut,
  AlertTriangle
} from 'lucide-react';
import { clearStoredAuth } from '../../lib/api';

interface AdminLayoutProps {
  currentTab: 'dashboard' | 'apps' | 'app_form' | 'messages' | 'downloaders' | 'settings';
  setTab: (tab: 'dashboard' | 'apps' | 'app_form' | 'messages' | 'downloaders' | 'settings', editId?: string) => void;
  onLogout: () => void;
  navigate: (path: string) => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentTab,
  setTab,
  onLogout,
  children,
}) => {
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    clearStoredAuth();
    onLogout();
  };

  const navItems = [
    { id: 'dashboard', label: 'Ringkasan / Dashboard', icon: LayoutDashboard },
    { id: 'apps', label: 'Katalog & Aplikasi', icon: Layers },
    { id: 'app_form', label: 'Tambah Aplikasi Baru', icon: PlusCircle },
    { id: 'messages', label: 'Pesan Kontak', icon: Mail },
    { id: 'downloaders', label: 'Data Pengunduh', icon: Users },
    { id: 'settings', label: 'Pengaturan Sistem', icon: Settings },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 md:sticky md:top-0 md:h-screen md:overflow-y-auto bg-slate-900 text-slate-300 shrink-0 flex flex-col justify-between border-r border-slate-800">
        <div>
          {/* Logo / Header */}
          <div className="p-6 border-b border-slate-800">
            <img
              src="/kasara-logo-light.png"
              alt="Kasara — Kemandirian Keuangan"
              className="h-10 w-auto object-contain"
            />
            <span className="text-[10px] text-white font-semibold uppercase tracking-wider block mt-2">
              Panel Administrator
            </span>
          </div>

          {/* Nav Items */}
          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Logout Control */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={() => setShowLogoutModal(true)}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 transition-colors"
            title="Keluar / Logout"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8 lg:p-10">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>

      {/* Logout Confirmation Modal (Msgbox) */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-red-100 text-red-600 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Konfirmasi Keluar
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Apakah Anda yakin ingin keluar dari Panel Administrator Kasara?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 shadow-sm transition-colors"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

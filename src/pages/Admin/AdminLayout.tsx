import React from 'react';
import { 
  LayoutDashboard, 
  Layers, 
  PlusCircle, 
  Mail, 
  Settings, 
  LogOut, 
  Globe, 
  ShieldCheck,
  User
} from 'lucide-react';
import { clearStoredAuth, getStoredUser } from '../../lib/api';

interface AdminLayoutProps {
  currentTab: 'dashboard' | 'apps' | 'app_form' | 'messages' | 'settings';
  setTab: (tab: 'dashboard' | 'apps' | 'app_form' | 'messages' | 'settings', editId?: string) => void;
  onLogout: () => void;
  navigate: (path: string) => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentTab,
  setTab,
  onLogout,
  navigate,
  children,
}) => {
  const user = getStoredUser();

  const handleLogoutClick = () => {
    clearStoredAuth();
    onLogout();
  };

  const navItems = [
    { id: 'dashboard', label: 'Ringkasan / Dashboard', icon: LayoutDashboard },
    { id: 'apps', label: 'Katalog & Aplikasi', icon: Layers },
    { id: 'app_form', label: 'Tambah Aplikasi Baru', icon: PlusCircle },
    { id: 'messages', label: 'Pesan Kontak', icon: Mail },
    { id: 'settings', label: 'Pengaturan Sistem', icon: Settings },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 shrink-0 flex flex-col justify-between border-r border-slate-800">
        <div>
          {/* Logo / Header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center font-black text-white text-base">
                M
              </div>
              <div>
                <h1 className="font-extrabold text-white text-base tracking-tight leading-tight">
                  Mashall Plan
                </h1>
                <span className="text-[10px] text-brand-400 font-semibold uppercase tracking-wider block">
                  Panel Administrator
                </span>
              </div>
            </div>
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

        {/* User Info & Bottom Controls */}
        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-xs">
              <User className="w-4 h-4" />
            </div>
            <div className="overflow-hidden">
              <span className="block text-xs font-bold text-white truncate">
                {user?.username || 'Administrator'}
              </span>
              <span className="block text-[10px] text-slate-400 truncate">
                {user?.role || 'Superadmin'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Lihat Web</span>
            </button>

            <button
              onClick={handleLogoutClick}
              className="inline-flex items-center justify-center p-2 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
              title="Keluar / Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8 lg:p-10">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

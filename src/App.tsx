import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Wizard } from './pages/Wizard';
import { Catalog } from './pages/Catalog';
import { AppDetail } from './pages/AppDetail';
import { Contact } from './pages/Contact';

// Admin Pages
import { AdminLogin } from './pages/Admin/AdminLogin';
import { AdminLayout } from './pages/Admin/AdminLayout';
import { AdminDashboard } from './pages/Admin/AdminDashboard';
import { AdminAppsList } from './pages/Admin/AdminAppsList';
import { AdminAppForm } from './pages/Admin/AdminAppForm';
import { AdminMessages } from './pages/Admin/AdminMessages';
import { AdminDownloaders } from './pages/Admin/AdminDownloaders';
import { AdminSettings } from './pages/Admin/AdminSettings';
import { getStoredToken } from './lib/api';
import { LanguageProvider } from './lib/i18n';

export const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });
  const [paramSlug, setParamSlug] = useState<string | null>(null);

  // Admin Sub-tab State
  const [adminTab, setAdminTab] = useState<'dashboard' | 'apps' | 'app_form' | 'messages' | 'downloaders' | 'settings'>('dashboard');
  const [adminEditId, setAdminEditId] = useState<string | undefined>(undefined);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(Boolean(getStoredToken()));

  // Listen to browser Back / Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string, param?: string) => {
    if (param) {
      setParamSlug(param);
    } else {
      setParamSlug(null);
    }
    setCurrentPath(path);
    window.history.pushState({}, '', path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminSetTab = (tab: 'dashboard' | 'apps' | 'app_form' | 'messages' | 'downloaders' | 'settings', editId?: string) => {
    setAdminTab(tab);
    setAdminEditId(editId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Determine if in Admin Mode
  const isInAdmin = currentPath.startsWith('/admin');

  if (isInAdmin) {
    if (!isAdminLoggedIn) {
      return (
        <AdminLogin
          onLoginSuccess={() => setIsAdminLoggedIn(true)}
        />
      );
    }

    return (
      <AdminLayout
        currentTab={adminTab}
        setTab={handleAdminSetTab}
        onLogout={() => setIsAdminLoggedIn(false)}
        navigate={navigate}
      >
        {adminTab === 'dashboard' && <AdminDashboard setTab={handleAdminSetTab} />}
        {adminTab === 'apps' && <AdminAppsList setTab={handleAdminSetTab} navigate={navigate} />}
        {adminTab === 'app_form' && <AdminAppForm appId={adminEditId} setTab={handleAdminSetTab} />}
        {adminTab === 'messages' && <AdminMessages />}
        {adminTab === 'downloaders' && <AdminDownloaders />}
        {adminTab === 'settings' && <AdminSettings />}
      </AdminLayout>
    );
  }

  // Public Facing Website Layout
  return (
    <LanguageProvider>
      <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
        <Navbar currentPath={currentPath} navigate={navigate} />

        <main className="flex-1">
          {currentPath === '/' && <Home navigate={navigate} />}
          {currentPath === '/tentang' && <About navigate={navigate} />}
          {currentPath === '/wizard' && <Wizard navigate={navigate} />}
          {currentPath === '/katalog' && (
            paramSlug ? (
              <AppDetail slug={paramSlug} navigate={navigate} />
            ) : (
              <Catalog navigate={navigate} />
            )
          )}
          {currentPath === '/kontak' && <Contact />}
          {/* Fallback to Home if unknown */}
          {currentPath !== '/' &&
            currentPath !== '/tentang' &&
            currentPath !== '/wizard' &&
            currentPath !== '/katalog' &&
            currentPath !== '/kontak' && (
              <Home navigate={navigate} />
            )}
        </main>

        <Footer navigate={navigate} />
      </div>
    </LanguageProvider>
  );
};
export default App;


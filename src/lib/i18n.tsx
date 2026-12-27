import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  USER_CATEGORIES,
  BUSINESS_TYPES,
  TRADE_CLASSIFICATIONS,
  ORGANIZATION_TYPES,
  SPECIAL_NEED_TYPES,
  PLATFORMS,
  ACCOUNTING_METHODS,
} from './constants';

export type Language = 'id' | 'en';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  isEn: boolean;
}

const LANG_STORAGE_KEY = 'kasara_lang';

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'id',
  setLang: () => {},
  toggleLang: () => {},
  isEn: false,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'id') return saved;
    } catch {
      // ignore storage errors
    }
    return 'id';
  });

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  const toggleLang = () => setLang(lang === 'id' ? 'en' : 'id');

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'en'
        ? 'Kasara – Financial Application Hub'
        : 'Kasara – Pusat Aplikasi Keuangan';
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, isEn: lang === 'en' }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextValue => useContext(LanguageContext);

// Localized Wizard & Catalog Option Helpers
export function getUserCategories(lang: Language) {
  if (lang === 'id') return USER_CATEGORIES;
  const enMap: Record<string, { title: string; description: string }> = {
    pribadi: {
      title: 'Personal Finance',
      description: 'Easily track daily income, expenses, savings, and household budgets.',
    },
    umkm: {
      title: 'MSME / Small Business',
      description: 'Record daily sales, inventory, customer credit/tabs, and calculate business profit.',
    },
    perusahaan: {
      title: 'Medium & Enterprise Business',
      description: 'Complete bookkeeping for growing businesses or multi-branch companies, including financial and tax reports.',
    },
    yayasan: {
      title: 'Foundations & Organizations',
      description: 'Track donations, program expenses, and generate clear financial reports for boards and donors.',
    },
    khusus: {
      title: 'Special Needs',
      description: 'For more specific financial management needs, such as project budgeting, production costing, rental management, or profit sharing.',
    },
  };
  return USER_CATEGORIES.map((c) => ({
    ...c,
    title: enMap[c.id]?.title || c.title,
    description: enMap[c.id]?.description || c.description,
  }));
}

export function getBusinessTypes(lang: Language) {
  if (lang === 'id') return BUSINESS_TYPES;
  const enMap: Record<string, { title: string; description: string }> = {
    dagang: {
      title: 'Trading / Retail Business',
      description: 'Selling goods or food directly to customers, such as stalls, shops, or culinary outlets.',
    },
    manufaktur: {
      title: 'Production / Manufacturing',
      description: 'Routinely processing raw materials into finished goods, such as bakeries, garment workshops, or factories.',
    },
    jasa: {
      title: 'Service Business',
      description: 'Offering services, skills, or repairs without physical stock sales, such as repair shops, laundry, or salons.',
    },
  };
  return BUSINESS_TYPES.map((b) => ({
    ...b,
    title: enMap[b.id]?.title || b.title,
    description: enMap[b.id]?.description || b.description,
  }));
}

export function getTradeClassifications(lang: Language) {
  if (lang === 'id') return TRADE_CLASSIFICATIONS;
  const enMap: Record<string, { title: string; description: string; examples: readonly string[] }> = {
    dagang_murni: {
      title: 'Direct Resale (Pure Retail)',
      description: 'Buy finished goods from suppliers and resell them directly to customers without further processing.',
      examples: ['Grocery Store / Mini Shop', 'Minimarket', 'Clothing Store', 'Phone / Electronics Shop'],
    },
    semi_manufaktur: {
      title: 'Make & Sell Directly (Culinary / Homemade)',
      description: 'Buy raw ingredients, cook or craft them yourself, and sell directly to customers.',
      examples: ['Food Stall & Restaurant', 'Coffee / Beverage Shop', 'Home Bakery & Cake Shop', 'Handicrafts'],
    },
  };
  return TRADE_CLASSIFICATIONS.map((tc) => ({
    ...tc,
    title: enMap[tc.id]?.title || tc.title,
    description: enMap[tc.id]?.description || tc.description,
    examples: enMap[tc.id]?.examples || tc.examples,
  }));
}

export function getOrganizationTypes(lang: Language) {
  if (lang === 'id') return ORGANIZATION_TYPES;
  const enMap: Record<string, { title: string; description: string }> = {
    sosial: {
      title: 'Social Foundation',
      description: 'Orphanages, charity foundations, donation funds, and humanitarian assistance programs.',
    },
    kemasyarakatan: {
      title: 'Community Organization',
      description: 'Neighborhood associations, youth groups, clubs, and civic communities.',
    },
    pendidikan: {
      title: 'Educational Organization',
      description: 'Private schools, boarding schools, course institutions, and training centers.',
    },
    lainnya: {
      title: 'Other Organization',
      description: 'Hobby clubs, professional communities, places of worship, or local committees.',
    },
  };
  return ORGANIZATION_TYPES.map((o) => ({
    ...o,
    title: enMap[o.id]?.title || o.title,
    description: enMap[o.id]?.description || o.description,
  }));
}

export function getSpecialNeedTypes(lang: Language) {
  if (lang === 'id') return SPECIAL_NEED_TYPES;
  const enMap: Record<string, { title: string; description: string }> = {
    anggaran_proyek: {
      title: 'Project Budgeting',
      description: 'Track budget plans, expense logs, milestone payments, and profit-loss per project.',
    },
    biaya_produksi: {
      title: 'Production Costing',
      description: 'Calculate raw material costs, labor wages, and overhead so pricing stays accurate and profitable.',
    },
    pengelolaan_sewa: {
      title: 'Rental Management',
      description: 'Track property or item rental schedules, monthly bills, security deposits, and due-date reminders.',
    },
    pembagian_hasil: {
      title: 'Profit Sharing System',
      description: 'Transparently record business profit splits, partner commissions, or investor revenue sharing.',
    },
  };
  return SPECIAL_NEED_TYPES.map((s) => ({
    ...s,
    title: enMap[s.id]?.title || s.title,
    description: enMap[s.id]?.description || s.description,
  }));
}

export function getPlatforms(lang: Language) {
  if (lang === 'id') return PLATFORMS;
  const enMap: Record<string, { title: string; description: string }> = {
    'android-offline': {
      title: 'Android Phone App (Offline)',
      description: 'Installed on Android phones and works smoothly without internet. Data stays safely on your device.',
    },
    'desktop-offline': {
      title: 'Computer / Laptop App (Offline)',
      description: 'Installed on Windows/Mac computers. Great for store cashiers or offices without needing internet.',
    },
    website: {
      title: 'Website (Open in Browser)',
      description: 'Access directly from your phone, tablet, or laptop browser anywhere with an internet connection.',
    },
    'offline-online': {
      title: 'Both Offline & Online',
      description: 'Keep recording transactions offline, and automatically sync your data online once reconnected.',
    },
  };
  return PLATFORMS.map((p) => ({
    ...p,
    title: enMap[p.id]?.title || p.title,
    description: enMap[p.id]?.description || p.description,
  }));
}

export function getAccountingMethods(lang: Language) {
  if (lang === 'id') return ACCOUNTING_METHODS;
  const enMap: Record<string, { title: string; badge: string; description: string; examples: readonly string[] }> = {
    cash_basis: {
      title: 'Simple Bookkeeping (Cash Basis)',
      badge: 'For Beginners',
      description:
        'A bookkeeping method focused on cash actually received and paid. Simply record your income and expenses.',
      examples: [
        'Beginners with no accounting background',
        'Personal finance management',
        'Stalls, small shops, and simple businesses',
      ],
    },
    accrual_basis: {
      title: 'Accrual Accounting (Accrual Basis)',
      badge: 'For Accounting Users',
      description:
        'An accounting method that recognizes revenue and expenses when transactions occur, regardless of when cash is received or paid.',
      examples: [
        'Businesses with credit and installment sales',
        'Businesses managing payables and receivables',
        'Companies and organizations',
      ],
    },
  };
  return ACCOUNTING_METHODS.map((m) => ({
    ...m,
    title: enMap[m.id]?.title || m.title,
    badge: enMap[m.id]?.badge || m.badge,
    description: enMap[m.id]?.description || m.description,
    examples: enMap[m.id]?.examples || m.examples,
  }));
}

export function translateCategoryLabel(slug?: string, fallback?: string, lang: Language = 'id'): string {
  if (lang === 'id') return fallback || slug || '';
  const map: Record<string, string> = {
    pribadi: 'Personal Finance',
    umkm: 'MSME',
    perusahaan: 'Enterprise',
    yayasan: 'Foundation & Org',
    khusus: 'Special Needs',
  };
  return (slug && map[slug]) || fallback || '';
}

export function translateBusinessTypeLabel(type?: string | null, lang: Language = 'id'): string {
  if (!type) return '';
  if (lang === 'id') return type;
  const map: Record<string, string> = {
    dagang: 'Trading',
    manufaktur: 'Manufacturing',
    jasa: 'Services',
  };
  return map[type] || type;
}

export function translateOrgTypeLabel(org?: string | null, lang: Language = 'id'): string {
  if (!org) return '';
  if (lang === 'id') return org;
  const map: Record<string, string> = {
    sosial: 'Social',
    kemasyarakatan: 'Community',
    pendidikan: 'Education',
    lainnya: 'Other',
  };
  return map[org] || org;
}

export function translatePlatformLabel(slug?: string, fallback?: string, lang: Language = 'id'): string {
  if (lang === 'id') return fallback || slug || 'Aplikasi';
  const map: Record<string, string> = {
    'android-offline': 'Android Offline',
    'desktop-offline': 'Desktop Offline',
    website: 'Website',
    'offline-online': 'Offline & Online',
  };
  return (slug && map[slug]) || fallback || 'Application';
}

import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Search,
  AlertCircle,
  PhoneCall,
  RotateCcw,
  Wallet,
  BookOpen,
  BarChart3
} from 'lucide-react';
import {
  UserCategory,
  BusinessType,
  BusinessClassification,
  OrganizationType,
  SpecialNeedType,
  PlatformType,
  AccountingMethod,
  Application
} from '../types';
import {
  useLanguage,
  getUserCategories,
  getBusinessTypes,
  getTradeClassifications,
  getOrganizationTypes,
  getSpecialNeedTypes,
  getPlatforms,
  getAccountingMethods,
} from '../lib/i18n';
import { api } from '../lib/api';
import { AppCard } from '../components/AppCard';

interface WizardProps {
  navigate: (path: string, param?: string) => void;
}

export const Wizard: React.FC<WizardProps> = ({ navigate }) => {
  const { lang, isEn } = useLanguage();
  const userCategories = getUserCategories(lang);
  const businessTypes = getBusinessTypes(lang);
  const tradeClassifications = getTradeClassifications(lang);
  const organizationTypes = getOrganizationTypes(lang);
  const specialNeedTypes = getSpecialNeedTypes(lang);
  const platforms = getPlatforms(lang);
  const accountingMethods = getAccountingMethods(lang);
  // Current step state
  // 1: Category
  // 2: Business Type (UMKM / Perusahaan)
  // 'org': Special Org Flow
  // 'special': Special Need Flow (Kebutuhan Khusus)
  // 3: Trade Classification
  // 4: Accounting Method (Cash Basis vs Accrual Basis)
  // 5: Platform
  // 6: Summary & Results
  const [currentStep, setCurrentStep] = useState<1 | 2 | 'org' | 'special' | 3 | 4 | 5 | 6>(1);

  // Selections
  const [selectedCategory, setSelectedCategory] = useState<UserCategory | null>(null);
  const [selectedBusinessType, setSelectedBusinessType] = useState<BusinessType | null>(null);
  const [selectedClassification, setSelectedClassification] = useState<BusinessClassification | null>(null);
  const [selectedOrgType, setSelectedOrgType] = useState<OrganizationType | null>(null);
  const [selectedSpecialNeed, setSelectedSpecialNeed] = useState<SpecialNeedType | null>(null);
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType | null>(null);
  const [selectedAccountingMethod, setSelectedAccountingMethod] = useState<AccountingMethod | null>(null);

  // Result search state
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [matchedApps, setMatchedApps] = useState<Application[]>([]);

  // Step 1: Select Category
  const handleSelectCategory = (catId: UserCategory) => {
    setSelectedCategory(catId);

    // Reset dependent child selections
    setSelectedBusinessType(null);
    setSelectedClassification(null);
    setSelectedOrgType(null);
    setSelectedSpecialNeed(null);
    setSelectedAccountingMethod(null);

    if (catId === 'khusus') {
      // Kebutuhan Khusus menuju pilihan detail kebutuhan khusus
      setCurrentStep('special');
    } else if (catId === 'pribadi') {
      // Keuangan Pribadi otomatis Cash Basis & langsung menuju Tahap 5 (Platform)
      setSelectedAccountingMethod('cash_basis');
      setCurrentStep(5);
    } else if (catId === 'yayasan') {
      // Yayasan dan Organisasi menuju alur khusus organisasi
      setCurrentStep('org');
    } else if (catId === 'umkm' || catId === 'perusahaan') {
      // UMKM dan Perusahaan menuju Tahap 2
      setCurrentStep(2);
    }
  };

  // Step 2: Select Business Type
  const handleSelectBusinessType = (typeId: BusinessType) => {
    setSelectedBusinessType(typeId);
    setSelectedClassification(null);

    if (typeId === 'dagang') {
      // Usaha Dagang menuju Tahap 3
      setCurrentStep(3);
    } else {
      // Manufaktur atau Jasa langsung menuju Tahap 4
      setCurrentStep(4);
    }
  };

  // Step 3: Select Trade Classification
  const handleSelectClassification = (classId: BusinessClassification) => {
    setSelectedClassification(classId);
    // Kedua pilihan menuju Tahap 4
    setCurrentStep(4);
  };

  // Special Org Flow: Select Org Type
  const handleSelectOrgType = (orgId: OrganizationType) => {
    setSelectedOrgType(orgId);
    // Setelah memilih jenis organisasi, arahkan pengguna ke Tahap 4 (Metode Pencatatan)
    setCurrentStep(4);
  };

  // Special Need Flow: Select Specific Need
  const handleSelectSpecialNeed = (specialId: SpecialNeedType) => {
    setSelectedSpecialNeed(specialId);
    setCurrentStep(4);
  };

  // Step 4: Select Accounting Method
  const handleSelectAccountingMethod = (methodId: AccountingMethod) => {
    setSelectedAccountingMethod(methodId);
    setCurrentStep(5);
  };

  // Step 5: Select Platform
  const handleSelectPlatform = (platId: PlatformType) => {
    setSelectedPlatform(platId);
    setHasSearched(false);
    setMatchedApps([]);
    setCurrentStep(6);
  };

  // Back Navigation Handler
  const handleBack = () => {
    if (currentStep === 2) {
      setCurrentStep(1);
    } else if (currentStep === 'org' || currentStep === 'special') {
      setCurrentStep(1);
    } else if (currentStep === 3) {
      setCurrentStep(2);
    } else if (currentStep === 4) {
      if (selectedCategory === 'yayasan') {
        setCurrentStep('org');
      } else if (selectedCategory === 'khusus') {
        setCurrentStep('special');
      } else if (selectedBusinessType === 'dagang') {
        setCurrentStep(3);
      } else {
        setCurrentStep(2);
      }
    } else if (currentStep === 5) {
      if (selectedCategory === 'pribadi') {
        setCurrentStep(1);
      } else {
        setCurrentStep(4);
      }
    } else if (currentStep === 6) {
      setCurrentStep(5);
    }
  };

  // Reset entire wizard
  const handleReset = () => {
    setSelectedCategory(null);
    setSelectedBusinessType(null);
    setSelectedClassification(null);
    setSelectedOrgType(null);
    setSelectedSpecialNeed(null);
    setSelectedPlatform(null);
    setSelectedAccountingMethod(null);
    setHasSearched(false);
    setMatchedApps([]);
    setCurrentStep(1);
  };

  // Execute Search on Step 6
  const executeSearch = async () => {
    setIsSearching(true);
    setHasSearched(true);

    try {
      const apps = await api.getApplications({
        category: selectedCategory || undefined,
        platform: selectedPlatform || undefined,
        business_type: selectedBusinessType || undefined,
        business_classification: selectedClassification || undefined,
        organization_type: selectedOrgType || undefined,
        special_need: selectedSpecialNeed || undefined,
        accounting_method: selectedAccountingMethod || undefined,
        status: 'published',
      });

      const filtered = apps.filter((app) => {
        if (!selectedAccountingMethod || !app.accounting_method || app.accounting_method === 'both') {
          return true;
        }
        return app.accounting_method === selectedAccountingMethod;
      });

      setMatchedApps(filtered);
    } catch (err) {
      console.error('Error finding matching apps:', err);
      setMatchedApps([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Helper Labels for Summary
  const getCategoryLabel = () => {
    return userCategories.find(c => c.id === selectedCategory)?.title || '-';
  };

  const getBusinessTypeLabel = () => {
    return businessTypes.find(b => b.id === selectedBusinessType)?.title || '-';
  };

  const getClassificationLabel = () => {
    return tradeClassifications.find(t => t.id === selectedClassification)?.title || '-';
  };

  const getOrgTypeLabel = () => {
    return organizationTypes.find(o => o.id === selectedOrgType)?.title || '-';
  };

  const getSpecialNeedLabel = () => {
    return specialNeedTypes.find(s => s.id === selectedSpecialNeed)?.title || '-';
  };

  const getPlatformLabel = () => {
    return platforms.find(p => p.id === selectedPlatform)?.title || '-';
  };

  const getAccountingMethodLabel = () => {
    return accountingMethods.find(m => m.id === selectedAccountingMethod)?.title || '-';
  };

  // Visual Progress Indicator
  const renderProgressBar = () => {
    const steps = [
      { id: 1, label: isEn ? 'Category' : 'Kategori' },
      {
        id: 2,
        label:
          selectedCategory === 'yayasan'
            ? isEn ? 'Organization' : 'Organisasi'
            : selectedCategory === 'khusus'
            ? isEn ? 'Need' : 'Kebutuhan'
            : isEn ? 'Business' : 'Jenis Usaha',
      },
      { id: 3, label: isEn ? 'Sales Model' : 'Cara Jualan' },
      { id: 4, label: isEn ? 'Method' : 'Pencatatan' },
      { id: 5, label: isEn ? 'Device' : 'Perangkat' },
      { id: 6, label: isEn ? 'Summary' : 'Ringkasan' },
    ];

    let activeNumber = 1;
    if (currentStep === 1) activeNumber = 1;
    else if (currentStep === 2 || currentStep === 'org' || currentStep === 'special') activeNumber = 2;
    else if (currentStep === 3) activeNumber = 3;
    else if (currentStep === 4) activeNumber = 4;
    else if (currentStep === 5) activeNumber = 5;
    else if (currentStep === 6) activeNumber = 6;

    return (
      <div className="w-full max-w-3xl mx-auto mb-12">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 z-0" />
          <div
            className="absolute top-1/2 left-0 h-1 bg-brand-600 -translate-y-1/2 z-0 transition-all duration-300"
            style={{ width: `${((activeNumber - 1) / 5) * 100}%` }}
          />
          {steps.map((s) => {
            const isCompleted = activeNumber > s.id;
            const isCurrent = activeNumber === s.id;
            return (
              <div key={s.id} className="relative z-10 flex flex-col items-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-colors shadow-sm ${isCompleted
                    ? 'bg-brand-600 text-white'
                    : isCurrent
                      ? 'bg-brand-600 text-white ring-4 ring-brand-100'
                      : 'bg-white border-2 border-slate-300 text-slate-500'
                    }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : s.id}
                </div>
                <span className={`text-[11px] mt-2 font-medium hidden sm:block ${isCurrent ? 'text-brand-600 font-bold' : 'text-slate-500'}`}>
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Wizard Header */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-3">
          {isEn
            ? 'Find the Right Financial App for You'
            : 'Temukan Aplikasi Keuangan yang Sesuai untuk Anda'}
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-2">
          {isEn
            ? 'Answer a few simple questions to find the application that best fits your needs.'
            : 'Jawab beberapa pertanyaan sederhana untuk menemukan aplikasi yang paling sesuai dengan kebutuhan Anda.'}
        </p>
      </div>

      {renderProgressBar()}

      {/* Main Form Body */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-10 transition-all">
        {/* ==================== TAHAP 1: KATEGORI PENGGUNA ==================== */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
                {isEn ? 'Step 1 of 6' : 'Tahap 1 dari 6'}
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                {isEn ? 'Who Is This App For?' : 'Untuk Siapa Aplikasi Ini?'}
              </h2>
              <p className="text-sm text-slate-600">
                {isEn
                  ? 'Select the option that best matches your current needs.'
                  : 'Pilih yang paling sesuai dengan kebutuhan Anda saat ini.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {userCategories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleSelectCategory(cat.id as UserCategory)}
                    className="p-6 text-left rounded-2xl border-2 border-slate-200 hover:border-brand-500 hover:bg-brand-50/20 hover:shadow-md transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-slate-100 group-hover:bg-brand-100 text-slate-700 group-hover:text-brand-700 flex items-center justify-center mb-4 transition-colors">
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="font-bold text-slate-900 text-base mb-1.5 group-hover:text-brand-600 transition-colors">
                        {cat.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-brand-600">
                      <span>{isEn ? 'Choose This' : 'Pilih Ini'}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAHAP 2: JENIS USAHA (UMKM & PERUSAHAAN) ==================== */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
                {isEn ? 'Step 2 of 6' : 'Tahap 2 dari 6'}
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                {isEn ? 'What Type of Business Do You Run?' : 'Apa Jenis Usaha Anda?'}
              </h2>
              <p className="text-sm text-slate-600">
                {isEn ? 'Previous choice:' : 'Pilihan sebelumnya:'}{' '}
                <span className="font-semibold text-brand-600">{getCategoryLabel()}</span>.{' '}
                {isEn
                  ? 'What are your daily business activities like?'
                  : 'Seperti apa kegiatan usaha Anda sehari-hari?'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
              {businessTypes.map((bt) => {
                const Icon = bt.icon;
                return (
                  <button
                    key={bt.id}
                    onClick={() => handleSelectBusinessType(bt.id as BusinessType)}
                    className="p-6 text-left rounded-2xl border-2 border-slate-200 hover:border-brand-500 hover:bg-brand-50/20 hover:shadow-md transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-slate-100 group-hover:bg-brand-100 text-slate-700 group-hover:text-brand-700 flex items-center justify-center mb-4 transition-colors">
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="font-bold text-slate-900 text-base mb-1.5 group-hover:text-brand-600 transition-colors">
                        {bt.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {bt.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-brand-600">
                      <span>{isEn ? 'Continue' : 'Lanjutkan'}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-slate-100">
              <button
                onClick={handleBack}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEn ? 'Back to Step 1' : 'Kembali ke Tahap 1'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ==================== TAHAP 3: KLASIFIKASI USAHA DAGANG ==================== */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
                {isEn ? 'Step 3 of 6' : 'Tahap 3 dari 6'}
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                {isEn ? 'How Do You Sell Your Products?' : 'Bagaimana Cara Anda Berjualan?'}
              </h2>
              <p className="text-sm text-slate-600">
                {isEn
                  ? 'Select the sales flow that most closely matches your daily operations.'
                  : 'Pilih cara jualan yang paling mirip dengan kegiatan usaha Anda sehari-hari.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              {tradeClassifications.map((tc) => (
                <button
                  key={tc.id}
                  onClick={() => handleSelectClassification(tc.id as BusinessClassification)}
                  className="p-6 text-left rounded-2xl border-2 border-slate-200 hover:border-brand-500 hover:bg-brand-50/20 hover:shadow-md transition-all group flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-sm mb-4">
                      {tc.id === 'dagang_murni' ? 'A' : 'B'}
                    </div>
                    <h3 className="font-bold text-slate-900 text-lg mb-2 group-hover:text-brand-600 transition-colors">
                      {tc.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mb-4">
                      {tc.description}
                    </p>
                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {isEn ? 'Business Examples:' : 'Contoh Usaha:'}
                      </span>
                      <ul className="text-xs text-slate-600 space-y-1">
                        {tc.examples.map((ex, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                            <span>{ex}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-brand-600">
                    <span>
                      {isEn ? 'Continue to Bookkeeping Method' : 'Pilih & Lanjut ke Cara Pencatatan'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-slate-100">
              <button
                onClick={handleBack}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEn ? 'Back to Step 2' : 'Kembali ke Tahap 2'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ==================== ALUR KHUSUS: YAYASAN DAN ORGANISASI ==================== */}
        {currentStep === 'org' && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
                {isEn ? 'Organization Type' : 'Pilihan Organisasi'}
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                {isEn ? 'What Type of Organization Are You?' : 'Apa Jenis Organisasi Anda?'}
              </h2>
              <p className="text-sm text-slate-600">
                {isEn
                  ? 'Select your organization type so financial reports stay organized and accountable.'
                  : 'Pilih jenis organisasi Anda agar laporan keuangannya rapi dan mudah dipertanggungjawabkan.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {organizationTypes.map((org) => (
                <button
                  key={org.id}
                  onClick={() => handleSelectOrgType(org.id as OrganizationType)}
                  className="p-6 text-left rounded-2xl border-2 border-slate-200 hover:border-amber-500 hover:bg-amber-50/20 hover:shadow-md transition-all group flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-bold text-slate-900 text-base mb-2 group-hover:text-amber-700 transition-colors">
                      {org.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {org.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                    <span>{isEn ? 'Continue to Bookkeeping Method' : 'Lanjut ke Cara Pencatatan'}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-slate-100">
              <button
                onClick={handleBack}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEn ? 'Back to Step 1' : 'Kembali ke Tahap 1'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ==================== ALUR KHUSUS: KEBUTUHAN KHUSUS ==================== */}
        {currentStep === 'special' && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">
                {isEn ? 'Special Needs' : 'Kebutuhan Khusus'}
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                {isEn ? 'What Specific Need Are You Looking For?' : 'Kebutuhan Apa yang Anda Cari?'}
              </h2>
              <p className="text-sm text-slate-600">
                {isEn
                  ? 'Select the specialized bookkeeping workflow that best matches your activity.'
                  : 'Pilih jenis pencatatan khusus yang paling cocok dengan kegiatan Anda.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {specialNeedTypes.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSelectSpecialNeed(item.id as SpecialNeedType)}
                  className="p-6 text-left rounded-2xl border-2 border-slate-200 hover:border-purple-500 hover:bg-purple-50/20 hover:shadow-md transition-all group flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-bold text-slate-900 text-base mb-2 group-hover:text-purple-700 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-purple-700">
                    <span>{isEn ? 'Continue to Bookkeeping Method' : 'Lanjut ke Cara Pencatatan'}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100">
              <button
                onClick={handleBack}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors w-fit"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEn ? 'Back to Step 1' : 'Kembali ke Tahap 1'}</span>
              </button>

              <button
                onClick={() => navigate('/kontak')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors w-fit"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{isEn ? 'Have Another Need? Contact Us' : 'Punya Kebutuhan Lain? Hubungi Kami'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ==================== TAHAP 4: METODE PENCATATAN ==================== */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
                {isEn ? 'Step 4 of 6' : 'Tahap 4 dari 6'}
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 mt-1 tracking-tight">
                {isEn ? 'Choose Your Bookkeeping Method' : 'Pilih Cara Pencatatan Keuangan'}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {isEn
                  ? 'Select the method that matches your understanding and needs.'
                  : 'Pilih metode yang sesuai dengan pemahaman dan kebutuhan Anda.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {accountingMethods.map((method) => {
                const isCash = method.id === 'cash_basis';
                const Icon = isCash ? Wallet : BookOpen;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => handleSelectAccountingMethod(method.id as AccountingMethod)}
                    className="p-6 text-left rounded-2xl border-2 border-slate-200 hover:border-brand-600 hover:bg-brand-50/15 hover:shadow-md transition-all group flex flex-col justify-between bg-white"
                  >
                    <div>
                      {/* Top Row: Icon + Pill Badge */}
                      <div className="flex items-center justify-between gap-3 mb-5">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                            isCash
                              ? 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100'
                              : 'bg-blue-50 text-blue-600 group-hover:bg-blue-100'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>

                        {isCash ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{method.badge}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700">
                            <BarChart3 className="w-3.5 h-3.5 text-blue-600" />
                            <span>{method.badge}</span>
                          </span>
                        )}
                      </div>

                      {/* Title & Description */}
                      <h3 className="font-bold text-slate-900 text-lg mb-2 group-hover:text-brand-600 transition-colors">
                        {method.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                        {method.description}
                      </p>

                      {/* Suitable For */}
                      <div className="space-y-2 pt-4 border-t border-slate-100">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                          {isEn ? 'Best For:' : 'Cocok Untuk:'}
                        </span>
                        <ul className="text-xs sm:text-sm text-slate-600 space-y-1.5">
                          {method.examples.map((ex, i) => (
                            <li key={i} className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-brand-600 shrink-0" />
                              <span>{ex}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-600">
                      <span>{isEn ? 'Continue to Device Selection' : 'Lanjut ke Pilihan Perangkat'}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-slate-100">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEn ? 'Back' : 'Kembali'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ==================== TAHAP 5: PILIH PLATFORM ==================== */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
                {isEn ? 'Step 5 of 6' : 'Tahap 5 dari 6'}
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                {isEn ? 'Choose Your Device' : 'Pilih Perangkat yang Dipakai'}
              </h2>
              <p className="text-sm text-slate-600">
                {isEn
                  ? 'Where do you plan to use this financial app day-to-day?'
                  : 'Di mana Anda ingin memakai aplikasi keuangan ini sehari-hari?'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              {platforms.map((plt) => {
                const Icon = plt.icon;
                return (
                  <button
                    key={plt.id}
                    onClick={() => handleSelectPlatform(plt.id as PlatformType)}
                    className="p-6 text-left rounded-2xl border-2 border-slate-200 hover:border-brand-500 hover:bg-brand-50/20 hover:shadow-md transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-slate-100 group-hover:bg-brand-100 text-slate-700 group-hover:text-brand-700 flex items-center justify-center mb-4 transition-colors">
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="font-bold text-slate-900 text-base mb-1.5 group-hover:text-brand-600 transition-colors">
                        {plt.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {plt.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-brand-600">
                      <span>{isEn ? 'Select & View Summary' : 'Pilih & Lihat Ringkasan'}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-slate-100">
              <button
                onClick={handleBack}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEn ? 'Back' : 'Kembali'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ==================== TAHAP 6: RINGKASAN PILIHAN & HASIL ==================== */}
        {currentStep === 6 && (
          <div className="space-y-8">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
                {isEn ? 'Step 6 of 6' : 'Tahap 6 dari 6'}
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                {isEn ? 'Your Selection Summary' : 'Ringkasan Pilihan Anda'}
              </h2>
              <p className="text-sm text-slate-600">
                {isEn
                  ? 'Review your choices below, then click search to see matching applications.'
                  : 'Cek kembali pilihan Anda di bawah ini, lalu klik cari untuk melihat aplikasi yang cocok.'}
              </p>
            </div>

            {/* Summary Card */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                {isEn ? 'Your Selected Needs:' : 'Pilihan Kebutuhan Anda:'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="bg-white p-4 rounded-xl border border-slate-200/80">
                  <span className="text-xs text-slate-500 block">{isEn ? 'Category:' : 'Kategori:'}</span>
                  <span className="font-bold text-slate-800 text-base">{getCategoryLabel()}</span>
                </div>

                {selectedBusinessType && (
                  <div className="bg-white p-4 rounded-xl border border-slate-200/80">
                    <span className="text-xs text-slate-500 block">{isEn ? 'Business Type:' : 'Jenis Usaha:'}</span>
                    <span className="font-bold text-slate-800 text-base">{getBusinessTypeLabel()}</span>
                  </div>
                )}

                {selectedClassification && (
                  <div className="bg-white p-4 rounded-xl border border-slate-200/80">
                    <span className="text-xs text-slate-500 block">{isEn ? 'Sales Model:' : 'Cara Berjualan:'}</span>
                    <span className="font-bold text-slate-800 text-base">{getClassificationLabel()}</span>
                  </div>
                )}

                {selectedOrgType && (
                  <div className="bg-white p-4 rounded-xl border border-slate-200/80">
                    <span className="text-xs text-slate-500 block">
                      {isEn ? 'Organization Type:' : 'Jenis Organisasi:'}
                    </span>
                    <span className="font-bold text-slate-800 text-base">{getOrgTypeLabel()}</span>
                  </div>
                )}

                {selectedSpecialNeed && (
                  <div className="bg-white p-4 rounded-xl border border-slate-200/80">
                    <span className="text-xs text-slate-500 block">
                      {isEn ? 'Special Need:' : 'Kebutuhan Khusus:'}
                    </span>
                    <span className="font-bold text-slate-800 text-base">{getSpecialNeedLabel()}</span>
                  </div>
                )}

                <div className="bg-white p-4 rounded-xl border border-slate-200/80">
                  <span className="text-xs text-slate-500 block">
                    {isEn ? 'Bookkeeping Method:' : 'Cara Pencatatan:'}
                  </span>
                  <span className="font-bold text-slate-800 text-base">{getAccountingMethodLabel()}</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200/80">
                  <span className="text-xs text-slate-500 block">{isEn ? 'Device:' : 'Perangkat:'}</span>
                  <span className="font-bold text-slate-800 text-base">{getPlatformLabel()}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200">
                <button
                  onClick={handleBack}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200/70 border border-slate-300 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{isEn ? 'Change Selection' : 'Ubah Pilihan'}</span>
                </button>

                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    onClick={handleReset}
                    className="inline-flex items-center justify-center p-2.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
                    title={isEn ? 'Start Over' : 'Ulangi dari Awal'}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    onClick={executeSearch}
                    disabled={isSearching}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-600/30 transition-all active:scale-95 disabled:opacity-50"
                  >
                    <Search className="w-4 h-4" />
                    <span>
                      {isSearching
                        ? isEn ? 'Searching...' : 'Mencari...'
                        : isEn ? 'Find Matching Apps' : 'Cari Aplikasi yang Sesuai'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Results Section */}
            {hasSearched && (
              <div className="pt-6 border-t border-slate-200 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900">
                    {isEn
                      ? `Recommended Applications (${matchedApps.length})`
                      : `Hasil Rekomendasi Aplikasi (${matchedApps.length})`}
                  </h3>
                </div>

                {matchedApps.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {matchedApps.map((app) => (
                      <AppCard
                        key={app.id}
                        app={app}
                        onSelect={(selected) => navigate('/katalog', selected.slug)}
                      />
                    ))}
                  </div>
                ) : (
                  /* Honest empty state as required by prompt */
                  <div className="bg-amber-50/70 border-2 border-dashed border-amber-300/80 rounded-2xl p-8 sm:p-10 text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <div className="max-w-md mx-auto space-y-2">
                      <h4 className="text-lg font-bold text-slate-900">
                        {isEn ? 'No Matching Applications Yet' : 'Belum Ada Aplikasi yang Cocok'}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {isEn
                          ? 'We do not currently have an app matching all your selections. Feel free to contact us so we can help find or build one for your needs.'
                          : 'Saat ini kami belum punya aplikasi yang pas dengan semua pilihan Anda. Silakan hubungi kami agar kami bisa bantu carikan atau buatkan yang sesuai kebutuhan Anda.'}
                      </p>
                    </div>
                    <div className="pt-2">
                      <button
                        onClick={() => navigate('/kontak')}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-sm transition-colors"
                      >
                        <PhoneCall className="w-4 h-4" />
                        <span>
                          {isEn ? 'Contact Us for Custom Needs' : 'Hubungi Kami untuk Kebutuhan Khusus'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};


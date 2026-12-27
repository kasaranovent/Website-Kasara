import React from 'react';
import { ArrowRight, HardDrive, WifiOff } from 'lucide-react';
import { Application } from '../types';
import { PlatformBadge } from './Badge';
import {
  useLanguage,
  translateCategoryLabel,
  translateBusinessTypeLabel,
  translateOrgTypeLabel,
} from '../lib/i18n';

interface AppCardProps {
  app: Application;
  onSelect: (app: Application) => void;
}

export const AppCard: React.FC<AppCardProps> = ({ app, onSelect }) => {
  const { lang, isEn } = useLanguage();
  const latest = app.latest_version;
  const isWeb = app.platform_slug === 'website';
  const displayName = (isEn && app.name_en?.trim()) || app.name;
  const displayShortDesc = (isEn && app.short_description_en?.trim()) || app.short_description;

  const formatFileSize = (bytes?: number) => {
    if (!bytes || bytes === 0) return null;
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-brand-300 transition-all duration-300 flex flex-col h-full group overflow-hidden">
      {/* Top Banner / Indicator */}
      <div className="p-6 pb-4 flex-1">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex flex-wrap gap-2">
            <PlatformBadge platformSlug={app.platform_slug} platformName={app.platform_name} />
            {app.is_offline ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                <WifiOff className="w-3 h-3 text-slate-500" />
                <span>Offline</span>
              </span>
            ) : null}
          </div>

          {app.featured ? (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
              {isEn ? 'Featured' : 'Unggulan'}
            </span>
          ) : null}
        </div>

        {/* Title & Optional App Icon */}
        <div className="flex items-center gap-3 mb-2">
          {app.icon_url && (
            <img
              src={app.icon_url}
              alt={displayName}
              onClick={() => onSelect(app)}
              className="w-11 h-11 rounded-2xl object-cover border border-slate-200/80 shrink-0 cursor-pointer shadow-2xs"
            />
          )}
          <h3
            onClick={() => onSelect(app)}
            className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors cursor-pointer line-clamp-1"
          >
            {displayName}
          </h3>
        </div>

        {/* Short Description */}
        <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed mb-4">
          {displayShortDesc}
        </p>

        {/* Target Category info */}
        <div className="flex flex-wrap gap-1.5 mb-4 text-xs">
          {app.category_name && (
            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
              {translateCategoryLabel(app.category_slug, app.category_name, lang)}
            </span>
          )}
          {app.business_type && (
            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium capitalize">
              {translateBusinessTypeLabel(app.business_type, lang)}
            </span>
          )}
          {app.business_classification && (
            <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-medium">
              {app.business_classification === 'dagang_murni'
                ? isEn ? 'Pure Retail' : 'Dagang Murni'
                : isEn ? 'Semi-Manufacturing' : 'Semi-Manufaktur'}
            </span>
          )}
          {app.organization_type && (
            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-medium capitalize">
              {translateOrgTypeLabel(app.organization_type, lang)}
            </span>
          )}
        </div>
      </div>

      {/* Meta Footer */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 mt-auto">
        <div className="flex items-center gap-3">
          {latest ? (
            <>
              <span className="font-semibold text-slate-700">v{latest.version_number}</span>
              {formatFileSize(latest.file_size) && (
                <span className="flex items-center gap-1 text-slate-500">
                  <HardDrive className="w-3 h-3" />
                  <span>{formatFileSize(latest.file_size)}</span>
                </span>
              )}
            </>
          ) : (
            <span className="italic text-slate-400">{isEn ? 'Coming soon' : 'Siap rilis'}</span>
          )}
        </div>

        <button
          onClick={() => onSelect(app)}
          className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700 transition-colors group-hover:translate-x-0.5"
        >
          <span>
            {isWeb
              ? isEn ? 'Open App' : 'Buka Aplikasi'
              : isEn ? 'Details & Download' : 'Detail & Unduh'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};


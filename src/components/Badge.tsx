import React from 'react';
import { Smartphone, Monitor, Globe, RefreshCw } from 'lucide-react';
import { useLanguage, translatePlatformLabel } from '../lib/i18n';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'neutral' | 'offline';
  size?: 'sm' | 'md';
  icon?: React.ElementType;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'neutral',
  size = 'sm',
  icon: Icon,
}) => {
  const variantStyles = {
    primary: 'bg-brand-50 text-brand-700 border-brand-200',
    secondary: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    offline: 'bg-teal-50 text-teal-800 border-teal-200',
  };

  const sizeStyles = {
    sm: 'text-xs px-2.5 py-0.5',
    md: 'text-sm px-3 py-1',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${variantStyles[variant]} ${sizeStyles[size]}`}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}
      <span>{label}</span>
    </span>
  );
};

export const PlatformBadge: React.FC<{ platformSlug?: string; platformName?: string }> = ({
  platformSlug,
  platformName,
}) => {
  const { lang } = useLanguage();
  const label = translatePlatformLabel(platformSlug, platformName, lang);

  switch (platformSlug) {
    case 'android-offline':
      return <Badge label={label} variant="offline" icon={Smartphone} />;
    case 'desktop-offline':
      return <Badge label={label} variant="secondary" icon={Monitor} />;
    case 'website':
      return <Badge label={label} variant="primary" icon={Globe} />;
    case 'offline-online':
      return <Badge label={label} variant="warning" icon={RefreshCw} />;
    default:
      return <Badge label={label} variant="neutral" />;
  }
};


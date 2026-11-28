'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../lib/types';

interface LanguageSelectorProps {
  currentLang: string;
  onLanguageChange: (lang: string) => void;
  variant?: 'compact' | 'card' | 'sidebar';
  showBothLabels?: boolean;
}

/** Shared 11-language selector used across Landing, Auth, and Dashboard Sidebar. */
export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  currentLang,
  onLanguageChange,
  variant = 'card',
  showBothLabels = false,
}) => {
  const wrapperClass =
    variant === 'compact'
      ? 'flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-semibold'
      : variant === 'sidebar'
      ? 'flex items-center space-x-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5'
      : 'flex items-center space-x-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold';

  const selectClass =
    variant === 'compact'
      ? 'bg-transparent text-slate-900 dark:text-slate-100 font-bold focus:outline-none cursor-pointer max-w-[75px] sm:max-w-none text-xs'
      : variant === 'sidebar'
      ? 'w-full bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer'
      : 'bg-transparent text-slate-900 dark:text-slate-100 font-bold focus:outline-none cursor-pointer';

  const iconClass =
    variant === 'sidebar'
      ? 'w-4 h-4 text-slate-400 shrink-0'
      : 'w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0';

  return (
    <div className={wrapperClass}>
      <Globe className={iconClass} />
      <select
        value={currentLang}
        onChange={(e) => onLanguageChange(e.target.value)}
        aria-label="Select platform language"
        className={selectClass}
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option
            key={lang.value}
            value={lang.value}
            className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          >
            {showBothLabels ? `${lang.nativeLabel} (${lang.label})` : lang.nativeLabel}
          </option>
        ))}
      </select>
    </div>
  );
};

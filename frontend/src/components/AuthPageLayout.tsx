'use client';

import React from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Sun,
  Moon,
  CheckCircle2,
  UserPlus,
  LogIn,
  Sparkles,
} from 'lucide-react';
import { UserInfo } from '../lib/types';
import { getText } from '../lib/translations';
import { AuthForm } from './AuthForm';
import { LanguageSelector } from './LanguageSelector';

export interface AuthScreenProps {
  mode: 'login' | 'signup';
  currentLang: string;
  onLanguageChange: (lang: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onLoginSuccess: (user: UserInfo) => void;
  onNavigate: (page: 'landing' | 'login' | 'signup' | 'dashboard', tab?: string) => void;
  onContinueAsGuest: () => void;
}

const AUTH_COPY = {
  login: {
    badgeKey: 'auth_login_badge',
    titleKey: 'auth_login_title',
    descKey: 'auth_login_desc',
    bulletKeys: ['auth_login_b1', 'auth_login_b2', 'auth_login_b3'],
    switchPromptKey: 'auth_login_sw_q',
    switchSubKey: 'auth_login_sw_sub',
    switchTarget: 'signup' as const,
    switchLabelKey: 'auth_login_sw_btn',
    initialTab: 'otp' as const,
  },
  signup: {
    badgeKey: 'auth_signup_badge',
    titleKey: 'auth_signup_title',
    descKey: 'auth_signup_desc',
    bulletKeys: ['auth_signup_b1', 'auth_signup_b2', 'auth_signup_b3'],
    switchPromptKey: 'auth_signup_sw_q',
    switchSubKey: 'auth_signup_sw_sub',
    switchTarget: 'login' as const,
    switchLabelKey: 'auth_signup_sw_btn',
    initialTab: 'register' as const,
  },
};

/** Shared full-page authentication layout parameterized for Sign In and Sign Up modes. */
export const AuthPageLayout: React.FC<AuthScreenProps> = ({
  mode,
  currentLang,
  onLanguageChange,
  isDarkMode,
  onToggleDarkMode,
  onLoginSuccess,
  onNavigate,
  onContinueAsGuest,
}) => {
  const cfg = AUTH_COPY[mode];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/60 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col justify-between transition-colors">
      <header className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800">
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center space-x-2 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 px-3 py-1.5 rounded-xl hover:bg-white dark:hover:bg-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{getText('auth_back_home', currentLang)}</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={onToggleDarkMode}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <LanguageSelector
            currentLang={currentLang}
            onLanguageChange={onLanguageChange}
            variant="card"
          />
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-300 text-xs font-bold border border-emerald-300 dark:border-emerald-700">
              {mode === 'login' ? (
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              )}
              <span>{getText(cfg.badgeKey, currentLang)}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {getText(cfg.titleKey, currentLang)}
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {getText(cfg.descKey, currentLang)}
            </p>

            <div className="space-y-2.5 pt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              {cfg.bulletKeys.map((bKey) => (
                <div key={bKey} className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{getText(bKey, currentLang)}</span>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-3">
              <div>
                <span className="block text-xs font-bold text-slate-900 dark:text-white">
                  {getText(cfg.switchPromptKey, currentLang)}
                </span>
                <span className="text-[11px] text-slate-500">{getText(cfg.switchSubKey, currentLang)}</span>
              </div>
              <button
                onClick={() => onNavigate(cfg.switchTarget)}
                className={`px-4 py-2 font-bold text-xs rounded-xl shadow-sm transition flex items-center space-x-1.5 shrink-0 ${
                  mode === 'login'
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white'
                }`}
              >
                {mode === 'login' ? (
                  <UserPlus className="w-3.5 h-3.5" />
                ) : (
                  <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                )}
                <span>{getText(cfg.switchLabelKey, currentLang)}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 dark:shadow-slate-950/60 border border-slate-200 dark:border-slate-800">
              <AuthForm
                currentLang={currentLang}
                initialTab={cfg.initialTab}
                onSuccess={onLoginSuccess}
                onContinueAsGuest={onContinueAsGuest}
                showHeader={true}
              />
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center py-4 text-xs text-slate-500 border-t border-slate-200/60 dark:border-slate-800">
        © 2026 Setu AI • Kisan Call Center: 1800-180-1551 (1551)
      </footer>
    </div>
  );
};

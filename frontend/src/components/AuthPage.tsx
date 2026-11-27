'use client';

import React, { useState } from 'react';
import { 
  Sprout, 
  ShieldCheck, 
  Globe, 
  Sun, 
  Moon, 
  Sparkles, 
  PhoneCall, 
  FileCheck, 
  X 
} from 'lucide-react';
import { UserInfo } from '../lib/types';
import { getText } from '../lib/translations';
import { AuthForm } from './AuthForm';
import { DocumentsRegulationsView } from './DocumentsRegulationsView';

interface AuthPageProps {
  currentLang: string;
  onLanguageChange: (lang: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onLoginSuccess: (user: UserInfo) => void;
  onContinueAsGuest: () => void;
  onGoHome?: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  currentLang,
  onLanguageChange,
  isDarkMode,
  onToggleDarkMode,
  onLoginSuccess,
  onContinueAsGuest,
  onGoHome,
}) => {
  const [showRegulationsModal, setShowRegulationsModal] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-agri-50/60 via-white to-amber-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col justify-between transition-colors">
      {/* Top Header */}
      <header className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex items-center justify-between border-b border-gray-200/60 dark:border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-agri-700 to-agri-500 flex items-center justify-center text-white shadow-md shadow-agri-700/20">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-extrabold text-xl tracking-tight text-agri-950 dark:text-white">
                Setu AI
              </span>
              <span className="text-2xs font-semibold px-2 py-0.5 rounded-full bg-agri-100 dark:bg-agri-900 text-agri-800 dark:text-agri-300 border border-agri-200 dark:border-agri-800">
                સેતુ • सेतु
              </span>
            </div>
            <p className="text-2xs text-gray-500 dark:text-gray-400">
              National Agriculture Welfare Intelligence Platform
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3">
          {onGoHome && (
            <button
              type="button"
              onClick={onGoHome}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition"
            >
              <span>🏠 Main Home</span>
            </button>
          )}

          <button
            type="button"
            onClick={onContinueAsGuest}
            className="hidden sm:inline-flex px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-bold text-xs transition"
          >
            <span>Dashboard 🚀</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="p-1.5 sm:p-2 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-amber-400 shadow-2xs hover:bg-gray-100 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Language Selector */}
          <div className="flex items-center space-x-1 sm:space-x-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-2 sm:px-2.5 py-1.5 shadow-2xs">
            <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-agri-700 dark:text-agri-400 shrink-0" />
            <select
              value={currentLang}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="max-w-[100px] sm:max-w-none bg-transparent text-gray-800 dark:text-gray-200 font-semibold text-xs sm:text-sm focus:outline-hidden cursor-pointer"
            >
              <option value="English" className="dark:bg-slate-800">English</option>
              <option value="Gujarati" className="dark:bg-slate-800">ગુજરાતી (Gujarati)</option>
              <option value="Hindi" className="dark:bg-slate-800">हिंदी (Hindi)</option>
              <option value="Marathi" className="dark:bg-slate-800">मराठी (Marathi)</option>
              <option value="Punjabi" className="dark:bg-slate-800">ਪੰਜਾਬੀ (Punjabi)</option>
              <option value="Bengali" className="dark:bg-slate-800">বাংলা (Bengali)</option>
              <option value="Telugu" className="dark:bg-slate-800">తెలుగు (Telugu)</option>
              <option value="Tamil" className="dark:bg-slate-800">தமிழ் (Tamil)</option>
              <option value="Kannada" className="dark:bg-slate-800">ಕನ್ನಡ (Kannada)</option>
              <option value="Malayalam" className="dark:bg-slate-800">മലയാളം (Malayalam)</option>
              <option value="Odia" className="dark:bg-slate-800">ଓଡ଼ିଆ (Odia)</option>
            </select>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center flex-1">
        {/* Left Side: Hero Information */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-agri-100/80 dark:bg-agri-900/50 text-agri-800 dark:text-agri-300 text-xs font-bold border border-agri-200 dark:border-agri-800 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-agri-600 dark:text-agri-400" />
            <span>AI-Powered Indian Agricultural Welfare Engine</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white">
            Smart Scheme Discovery & Eligibility for{' '}
            <span className="bg-gradient-to-r from-agri-700 via-agri-600 to-amber-600 dark:from-agri-400 dark:to-amber-300 bg-clip-text text-transparent">
              Every Indian Farmer
            </span>
          </h1>

          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-xl leading-relaxed">
            Discover 929+ Central and State welfare subsidies (PM-KISAN, Tractor Sahay, PM-KUSUM Solar, PMFBY Crop Insurance), check exact rule-by-rule eligibility, download 1-click printable application kits, and chat in your mother tongue.
          </p>

          {/* Value Highlights Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-gray-200/80 dark:border-slate-800 shadow-xs">
              <span className="text-xl font-bold text-agri-700 dark:text-agri-400 block">929+</span>
              <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">Verified Schemes</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-gray-200/80 dark:border-slate-800 shadow-xs">
              <span className="text-xl font-bold text-emerald-700 dark:text-emerald-400 block">11 Languages</span>
              <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">Native Indian Voice</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-gray-200/80 dark:border-slate-800 shadow-xs col-span-2 sm:col-span-1">
              <span className="text-xl font-bold text-amber-600 dark:text-amber-400 block">100% Free</span>
              <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">Direct Portal Links</span>
            </div>
          </div>

          {/* Quick Helpline Badge */}
          <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
            <PhoneCall className="w-3.5 h-3.5 text-agri-600" />
            <span>Kisan Call Center Toll-Free: <strong>1800-180-1551</strong> (24x7 Government Helpline)</span>
          </div>

          {/* Official Documents & Government Regulations Guide Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowRegulationsModal(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-emerald-500/40 dark:border-emerald-500/50 text-emerald-800 dark:text-emerald-300 text-xs font-bold shadow-xs hover:bg-emerald-50 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <FileCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>📜 Required Documents & Regulations Guide (દસ્તાવેજો અને સરકારી નિયમો)</span>
            </button>
          </div>
        </div>

        {/* Right Side: Auth Card using shared AuthForm */}
        <div className="lg:col-span-5">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl dark:shadow-2xl border border-gray-200/90 dark:border-slate-800 overflow-hidden transition-all">
            {/* Card Header */}
            <div className="bg-gradient-to-r from-agri-800 to-agri-600 dark:from-slate-900 dark:to-agri-950 px-6 py-5 text-white border-b border-agri-700/50 dark:border-slate-800">
              <div className="flex items-center space-x-2.5">
                <ShieldCheck className="w-6 h-6 text-emerald-300" />
                <div>
                  <h2 className="text-base font-bold">
                    {getText('auth_modal_title', currentLang)}
                  </h2>
                  <p className="text-2xs text-agri-100 dark:text-gray-400">
                    Sign in to save your profile, generate PDF kits, and get alerts
                  </p>
                </div>
              </div>
            </div>

            {/* Auth Form with guest pass option */}
            <AuthForm
              currentLang={currentLang}
              onSuccess={onLoginSuccess}
              onContinueAsGuest={onContinueAsGuest}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200/50 dark:border-slate-800">
        <span>© 2026 Setu AI (સેતુ / सेतु) • Developed for Indian Farmers Welfare • All Central & State Schemes</span>
      </footer>

      {/* Official Documents & Government Regulations Modal */}
      {showRegulationsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 my-8 max-h-[90vh] overflow-y-auto relative">
            <button
              type="button"
              onClick={() => setShowRegulationsModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white bg-slate-100 dark:bg-slate-800 transition cursor-pointer"
              title="Close Guide"
            >
              <X className="w-5 h-5" />
            </button>
            <DocumentsRegulationsView currentLang={currentLang} />
          </div>
        </div>
      )}
    </div>
  );
};

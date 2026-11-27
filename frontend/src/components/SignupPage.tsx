'use client';

import React from 'react';
import { 
  Sprout, 
  ArrowLeft, 
  ShieldCheck, 
  Globe, 
  Sun, 
  Moon, 
  CheckCircle2, 
  PhoneCall,
  LogIn,
  Sparkles
} from 'lucide-react';
import { UserInfo } from '../lib/types';
import { AuthForm } from './AuthForm';

interface SignupPageProps {
  currentLang: string;
  onLanguageChange: (lang: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onLoginSuccess: (user: UserInfo) => void;
  onNavigate: (page: 'landing' | 'login' | 'signup' | 'dashboard', tab?: string) => void;
  onContinueAsGuest: () => void;
}

export const SignupPage: React.FC<SignupPageProps> = ({
  currentLang,
  onLanguageChange,
  isDarkMode,
  onToggleDarkMode,
  onLoginSuccess,
  onNavigate,
  onContinueAsGuest,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/60 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col justify-between transition-colors">
      {/* Top Navbar */}
      <header className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800">
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center space-x-2 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 px-3 py-1.5 rounded-xl hover:bg-white dark:hover:bg-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{currentLang === 'Gujarati' ? 'મુખ્ય પેજ પર પાછા જાઓ 🏠' : 'Back to Home 🏠'}</span>
        </button>

        <div className="flex items-center space-x-3">
          {/* Theme Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-750 transition"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Language Selector */}
          <div className="flex items-center space-x-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold">
            <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <select
              value={currentLang}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="bg-transparent text-slate-900 dark:text-slate-100 font-bold focus:outline-none cursor-pointer"
            >
              <option value="English" className="dark:bg-slate-800">English</option>
              <option value="Gujarati" className="dark:bg-slate-800">ગુજરાતી</option>
              <option value="Hindi" className="dark:bg-slate-800">हिंदी</option>
            </select>
          </div>
        </div>
      </header>

      {/* Main Signup Section */}
      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Pitch */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-300 text-xs font-bold border border-emerald-300 dark:border-emerald-700">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Create Free Farmer Account</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {currentLang === 'Gujarati'
                ? 'નવું ખેડૂત ખાતું બનાવો 🌾'
                : 'Register as a Verified Farmer 🌾'}
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {currentLang === 'Gujarati'
                ? 'તમારી જમીન અને પાકની વિગતો સાચવો, ગુજરાત i-Khedut અને કેન્દ્ર સરકારની ૯૨૯+ યોજનાઓ માટે તરત જ પાત્રતા તપાસો.'
                : 'Save your farm details once to unlock personalized eligibility reports, 1-click printable application kits, and direct portal links.'}
            </p>

            <div className="space-y-3 pt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <div className="flex items-center space-x-2.5">
                <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold flex items-center justify-center shrink-0">
                  ✓
                </div>
                <span><strong>100% Free</strong> with no hidden agent fees or commissions</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold flex items-center justify-center shrink-0">
                  ✓
                </div>
                <span>Instant 4-digit mobile verification code</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold flex items-center justify-center shrink-0">
                  ✓
                </div>
                <span>7/12 & 8-A computerized land record validation support</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-3">
              <div>
                <span className="block text-xs font-bold text-slate-900 dark:text-white">
                  {currentLang === 'Gujarati' ? 'પહેલેથી ખાતું છે?' : 'Already have an account?'}
                </span>
                <span className="text-[11px] text-slate-500">
                  Sign in with your mobile number or PIN.
                </span>
              </div>
              <button
                onClick={() => onNavigate('login')}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center space-x-1.5 shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                <span>Sign In 🔑</span>
              </button>
            </div>
          </div>

          {/* Right Registration Form */}
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 dark:shadow-slate-950/60 border border-slate-200 dark:border-slate-800">
              <AuthForm
                currentLang={currentLang}
                initialTab="register"
                onSuccess={onLoginSuccess}
                onContinueAsGuest={onContinueAsGuest}
                showHeader={true}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-slate-500 border-t border-slate-200/60 dark:border-slate-800">
        © 2026 Setu AI • Kisan Call Center: 1800-180-1551 (1551)
      </footer>
    </div>
  );
};

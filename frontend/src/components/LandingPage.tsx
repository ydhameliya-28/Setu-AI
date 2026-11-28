'use client';

import React, { useState } from 'react';
import { 
  Sprout, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  PhoneCall, 
  Globe, 
  Sun, 
  Moon, 
  ChevronDown,
  LogIn, 
  UserPlus, 
  LayoutDashboard,
  BookOpen,
  ArrowUpRight,
  Menu,
  X
} from 'lucide-react';
import { UserInfo } from '../lib/types';

interface LandingPageProps {
  currentLang: string;
  onLanguageChange: (lang: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  currentUser: UserInfo | null;
  onNavigate: (page: 'landing' | 'login' | 'signup' | 'dashboard', tab?: string) => void;
  onLogout: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  currentLang,
  onLanguageChange,
  isDarkMode,
  onToggleDarkMode,
  currentUser,
  onNavigate,
  onLogout,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const toggleFaq = (index: number) => {
    setOpenFaq(prev => prev === index ? null : index);
  };

  const isGujarati = currentLang === 'Gujarati';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 overflow-x-hidden">
      {/* ========================================================= */}
      {/* 1. TOP RESPONSIVE NAVIGATION BAR (MOBILE / TABLET / PC)   */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between">
          {/* Logo & Brand Identity (Optimized for all viewports) */}
          <div 
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('landing');
            }}
            className="flex items-center space-x-2.5 sm:space-x-3 cursor-pointer group shrink-0"
          >
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-emerald-600 via-green-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/25 group-hover:scale-105 transition-transform">
              <Sprout className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5 sm:space-x-2">
                <span className="font-black text-lg sm:text-xl tracking-tight text-slate-900 dark:text-white">
                  Setu AI
                </span>
                <span className="px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                  સેતુ • सेतु
                </span>
              </div>
              <p className="hidden md:block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                National Agritech Welfare Intelligence Platform
              </p>
            </div>
          </div>

          {/* Center Navigation Links (Desktop / Laptop >= lg) */}
          <nav className="hidden lg:flex items-center space-x-1 font-semibold text-xs text-slate-700 dark:text-slate-300">
            <a 
              href="#about-platform"
              className="px-3.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
            >
              💡 {isGujarati ? 'પ્લેટફોર્મ પરિચય' : 'About Setu AI'}
            </a>
            <a 
              href="#how-to-use"
              className="px-3.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
            >
              📖 {isGujarati ? 'ઉપયોગ કેવી રીતે કરવો' : 'How to Use'}
            </a>
            <a 
              href="#core-features"
              className="px-3.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
            >
              🎯 {isGujarati ? 'મુખ્ય સુવિધાઓ' : 'Capabilities'}
            </a>
            <a 
              href="#faq-section"
              className="px-3.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
            >
              ❓ {isGujarati ? 'પ્રશ્નોત્તરી (FAQ)' : 'FAQ & Help'}
            </a>
            <button 
              onClick={() => onNavigate('dashboard')}
              className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-bold transition flex items-center space-x-1 hover:bg-emerald-100 dark:hover:bg-emerald-900/60"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>{isGujarati ? 'ડેશબોર્ડ ખોલો 🚀' : 'Open Dashboard 🚀'}</span>
            </button>
          </nav>

          {/* Right Action Controls: Lang + Theme + Auth + Mobile Toggle */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5">
            {/* Theme Toggle */}
            <button
              onClick={onToggleDarkMode}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-1.5 sm:p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>

            {/* Language Selector */}
            <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-semibold">
              <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <select
                value={currentLang}
                onChange={(e) => onLanguageChange(e.target.value)}
                className="bg-transparent text-slate-900 dark:text-slate-100 font-bold focus:outline-none cursor-pointer max-w-[65px] sm:max-w-none text-xs"
              >
                <option value="English" className="dark:bg-slate-800">English</option>
                <option value="Gujarati" className="dark:bg-slate-800">ગુજરાતી</option>
                <option value="Hindi" className="dark:bg-slate-800">हिंदी</option>
                <option value="Marathi" className="dark:bg-slate-800">मराठी</option>
                <option value="Punjabi" className="dark:bg-slate-800">ਪੰਜਾਬੀ</option>
                <option value="Bengali" className="dark:bg-slate-800">বাংলা</option>
                <option value="Telugu" className="dark:bg-slate-800">తెలుగు</option>
                <option value="Tamil" className="dark:bg-slate-800">தமிழ்</option>
                <option value="Kannada" className="dark:bg-slate-800">ಕನ್ನಡ</option>
                <option value="Malayalam" className="dark:bg-slate-800">മലയാളം</option>
                <option value="Odia" className="dark:bg-slate-800">ଓડ଼િଆ</option>
              </select>
            </div>

            {/* Desktop / Tablet Auth Buttons (hidden on small mobile, accessible via hamburger) */}
            <div className="hidden sm:flex items-center space-x-2">
              {currentUser ? (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center space-x-1.5"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[110px]">{currentUser.full_name || 'Farmer'}</span>
                  </button>
                  <button
                    onClick={onLogout}
                    className="p-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition"
                    title="Sign Out"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-1.5 md:space-x-2">
                  <button
                    onClick={() => onNavigate('login')}
                    className="px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition flex items-center space-x-1"
                  >
                    <LogIn className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Sign In</span>
                  </button>
                  <button
                    onClick={() => onNavigate('signup')}
                    className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center space-x-1.5 whitespace-nowrap"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Register 🌾</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-emerald-600" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer / Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 py-4 space-y-3 animate-fade-in shadow-xl">
            <div className="grid grid-cols-2 gap-2 pb-2">
              <a 
                href="#about-platform"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-emerald-50 dark:hover:bg-emerald-950 transition flex items-center space-x-1.5"
              >
                <span>💡</span>
                <span>{isGujarati ? 'પ્લેટફોર્મ પરિચય' : 'About Platform'}</span>
              </a>
              <a 
                href="#how-to-use"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-emerald-50 dark:hover:bg-emerald-950 transition flex items-center space-x-1.5"
              >
                <span>📖</span>
                <span>{isGujarati ? 'ઉપયોગ પદ્ધતિ' : 'How to Use'}</span>
              </a>
              <a 
                href="#core-features"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-emerald-50 dark:hover:bg-emerald-950 transition flex items-center space-x-1.5"
              >
                <span>🎯</span>
                <span>{isGujarati ? 'મુખ્ય સુવિધાઓ' : 'Capabilities'}</span>
              </a>
              <a 
                href="#faq-section"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-emerald-50 dark:hover:bg-emerald-950 transition flex items-center space-x-1.5"
              >
                <span>❓</span>
                <span>{isGujarati ? 'વારંવાર પ્રશ્નો' : 'FAQ & Help'}</span>
              </a>
            </div>

            {/* Mobile Actions */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('dashboard');
                }}
                className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center space-x-2"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>{isGujarati ? 'ડેશબોર્ડ ખોલો 🚀' : 'Launch Farm Dashboard 🚀'}</span>
              </button>

              {!currentUser ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('login');
                    }}
                    className="py-2.5 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl text-center flex items-center justify-center space-x-1.5"
                  >
                    <LogIn className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Sign In</span>
                  </button>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('signup');
                    }}
                    className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl text-center flex items-center justify-center space-x-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Register Free 🌾</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full py-2.5 bg-rose-50 dark:bg-rose-950/60 text-rose-600 font-bold text-xs rounded-xl text-center"
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ========================================================= */}
      {/* 2. HERO SECTION: INSPIRING INTRODUCTION & MISSION          */}
      {/* ========================================================= */}
      <section className="relative overflow-hidden pt-8 pb-14 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
        {/* Background Atmospheric Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-emerald-500/10 via-green-500/5 to-transparent blur-3xl pointer-events-none" />
        <div className="absolute right-0 top-12 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-4 sm:space-y-6">
            {/* Top Innovation Pill Badge */}
            <div className="inline-flex items-center space-x-1.5 sm:space-x-2 px-3 sm:px-4 py-1.5 rounded-full bg-emerald-100/80 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-300 text-[11px] sm:text-xs font-bold border border-emerald-300/80 dark:border-emerald-700/60 shadow-xs backdrop-blur-sm max-w-full">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate sm:whitespace-normal">
                {isGujarati
                  ? 'સેતુ AI • ભારતીય ખેડૂતો માટે ડિજિટલ સબસિડી અને કૃષિ કલ્યાણ માર્ગદર્શક'
                  : 'Setu AI • India\'s Digital Agriculture Welfare & Subsidy Platform'}
              </span>
            </div>

            {/* Main Introduction Headline */}
            <h1 className="text-2.5xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.2] sm:leading-[1.15] text-slate-900 dark:text-white">
              {isGujarati ? (
                <>
                  ખેડૂતો અને સરકારી સબસિડી વચ્ચેનો{' '}
                  <span className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 bg-clip-text text-transparent block sm:inline">
                    વિશ્વસનીય ડિજિટલ સેતુ
                  </span>
                </>
              ) : (
                <>
                  Demystifying Government Welfare Subsidies for{' '}
                  <span className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-500 bg-clip-text text-transparent block sm:inline">
                    Every Indian Farmer
                  </span>
                </>
              )}
            </h1>

            {/* Sub-headline Platform Overview */}
            <p className="text-xs sm:text-base md:text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed px-1 sm:px-0">
              {isGujarati
                ? 'સેતુ AI એ ભારતનું અધિકૃત કૃષિ કલ્યાણ પ્લેટફોર્મ છે જે ખેડૂતોને તેમની જમીન, પાક અને શ્રેણી મુજબ મળવાપાત્ર તમામ કેન્દ્રીય અને રાજ્ય સબસિડીઓની સચોટ માહિતી, પાત્રતા ગણતરી, 1-ક્લિક પ્રિન્ટેબલ કિટ અને અધિકૃત અરજી પોર્ટલ માર્ગદર્શન 100% મફતમાં પૂરું પાડે છે.'
                : 'Setu AI is an open, transparent welfare intelligence engine. We translate complex government gazettes and scheme guidelines into clear, actionable advice. Find eligible subsidies for your farmland, calculate exact financial benefits, and get official application kits with zero middlemen.'}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2 sm:pt-4 max-w-md sm:max-w-none mx-auto">
              <button
                onClick={() => onNavigate('dashboard')}
                className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-sm sm:text-base rounded-2xl shadow-xl shadow-emerald-600/30 transition transform hover:-translate-y-0.5 flex items-center justify-center space-x-2"
              >
                <span>{isGujarati ? 'ખેડૂત ડેશબોર્ડમાં પ્રવેશ કરો 🚀' : 'Launch Farm Dashboard 🚀'}</span>
                <ArrowRight className="w-5 h-5 shrink-0" />
              </button>

              <a
                href="#how-to-use"
                className="w-full sm:w-auto px-5 sm:px-6 py-3.5 sm:py-4 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold text-sm sm:text-base rounded-2xl border-2 border-slate-200 dark:border-slate-800 shadow-md transition flex items-center justify-center space-x-2"
              >
                <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{isGujarati ? 'વેબસાઇટ માર્ગદર્શિકા વાંચો 📖' : 'Read Usage Guide 📖'}</span>
              </a>

              {!currentUser && (
                <button
                  onClick={() => onNavigate('signup')}
                  className="w-full sm:w-auto px-5 sm:px-6 py-3.5 sm:py-4 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 text-emerald-900 dark:text-emerald-300 font-bold text-sm sm:text-base rounded-2xl border border-emerald-300 dark:border-emerald-700 transition flex items-center justify-center space-x-2"
                >
                  <UserPlus className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{isGujarati ? 'મફત રજીસ્ટ્રેશન 🌾' : 'Create Farmer Profile 🌾'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. LIVE PLATFORM TRUST METRICS RIBBON (RESPONSIVE GRID)    */}
      {/* ========================================================= */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center md:divide-x divide-slate-200 dark:divide-slate-800">
            <div className="p-2 sm:p-0">
              <span className="block text-xl sm:text-2xl lg:text-3xl font-black text-emerald-600 dark:text-emerald-400">929+</span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 block">
                {isGujarati ? 'ચકાસાયેલ સરકારી યોજનાઓ' : 'Central & State Schemes'}
              </span>
            </div>
            <div className="p-2 sm:p-0">
              <span className="block text-xl sm:text-2xl lg:text-3xl font-black text-blue-600 dark:text-blue-400">11 Languages</span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 block">
                {isGujarati ? 'સ્થાનિક ભારતીય ભાષાઓ' : 'Native Regional Languages'}
              </span>
            </div>
            <div className="p-2 sm:p-0">
              <span className="block text-xl sm:text-2xl lg:text-3xl font-black text-purple-600 dark:text-purple-400">0% Agent Fee</span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 block">
                {isGujarati ? 'કોઈ વચેટીયા કે દલાલી નહીં' : '100% Free & Direct Links'}
              </span>
            </div>
            <div className="p-2 sm:p-0">
              <span className="block text-xl sm:text-2xl lg:text-3xl font-black text-amber-600 dark:text-amber-400">Govt Grounded</span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 block">
                {isGujarati ? 'સત્તાવાર ગેઝેટ નિયમો' : 'Official Gazette Rulebook'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. PLATFORM INTRODUCTION: WHAT IS SETU AI & OUR PURPOSE    */}
      {/* ========================================================= */}
      <section id="about-platform" className="py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/70 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            Platform Introduction
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white mt-3">
            {isGujarati ? 'સેતુ AI શું છે અને ખેડૂતોને કઈ રીતે મદદ કરે છે?' : 'What is Setu AI & Why Was It Built?'}
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            {isGujarati
              ? 'હજારો સરકારી યોજનાઓ હોવા છતાં, માહિતીના અભાવ અને વચેટીયાઓના કારણે લાખો ખેડૂતો તેમના હકની સબસિડી મેળવી શકતા નથી. સેતુ AI આ સમસ્યાનો કાયમી ડિજિટલ ઉકેલ છે.'
              : 'Despite hundreds of welfare programs, millions of farmers miss out on subsidies due to fragmented guidelines, lack of awareness, and predatory middlemen. Setu AI bridges this gap with transparent, automated intelligence.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {/* Pillar 1: Grounded Rules */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-500/50 transition duration-200 flex flex-col justify-between">
            <div className="space-y-3 sm:space-y-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xl sm:text-2xl shadow-xs">
                🏛️
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {isGujarati ? 'અધિકૃત સરકારી નિયમો' : 'Official Gazette Grounded'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isGujarati
                  ? 'તમામ યોજનાઓની પાત્રતા અને શરતો કેન્દ્ર સરકાર અને રાજ્ય કૃષિ વિભાગના સત્તાવાર પરિપત્રો અને જી.આર. (G.R.) મુજબ ચકાસવામાં આવે છે.'
                  : 'Every eligibility formula and subsidy percentage is directly synchronized with verified gazette notifications and ministry portals (PM-KISAN, SMAM, PMFBY, NFSM, MIDH, state portals).'}
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4 mr-1.5 shrink-0" />
              <span>100% Verified Scheme Rules</span>
            </div>
          </div>

          {/* Pillar 2: Zero Middlemen */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-500/50 transition duration-200 flex flex-col justify-between">
            <div className="space-y-3 sm:space-y-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xl sm:text-2xl shadow-xs">
                🛡️
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {isGujarati ? 'ઝીરો વચેટીયા અને દલાલી' : 'Zero Middleman Exploitation'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isGujarati
                  ? 'ખેડૂતોને કોઈ પણ એજન્ટને કમિશન ચૂકવવાની જરૂર નથી. સેતુ AI તમને સીધા સરકારી પોર્ટલ પર અરજી કરવાની લિંક અને જરૂરી કાગળોની કિટ આપે છે.'
                  : 'No commissions, hidden fees, or middlemen. Farmers receive direct verified links to official portals along with a complete pre-application document kit to submit directly.'}
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-semibold text-blue-600 dark:text-blue-400">
              <CheckCircle2 className="w-4 h-4 mr-1.5 shrink-0" />
              <span>Direct DBT Benefit To Bank Account</span>
            </div>
          </div>

          {/* Pillar 3: Inclusive Regional Access */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-500/50 transition duration-200 flex flex-col justify-between">
            <div className="space-y-3 sm:space-y-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-xl sm:text-2xl shadow-xs">
                🗣️
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {isGujarati ? 'માતૃભાષા અને વોઈસ સપોર્ટ' : 'Multilingual & Voice-First'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isGujarati
                  ? 'ગુજરાતી, હિન્દી સહિત ૧૧ ભારતીય ભાષાઓમાં ઉપલબ્ધ. ખેડૂતો બોલીને પ્રશ્નો પૂછી શકે છે અને સરળ ભાષામાં માર્ગદર્શન મેળવી શકે છે.'
                  : 'Engineered for rural India with voice assistance and 11 native languages so every farmer, regardless of digital literacy, can explore and apply with ease.'}
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-semibold text-purple-600 dark:text-purple-400">
              <CheckCircle2 className="w-4 h-4 mr-1.5 shrink-0" />
              <span>Accessible to Every Rural Citizen</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. WEBSITE USAGE GUIDE: STEP-BY-STEP WORKFLOW             */}
      {/* ========================================================= */}
      <section id="how-to-use" className="py-14 sm:py-20 bg-slate-100/60 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-100/80 dark:bg-emerald-950/70 px-3 py-1 rounded-full border border-emerald-300 dark:border-emerald-800">
              Step-by-Step Guide
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white mt-3">
              {isGujarati ? 'સેતુ AI નો ઉપયોગ કેવી રીતે કરવો?' : 'How to Use This Website: 4 Simple Steps'}
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-400 mt-2">
              {isGujarati
                ? 'કોઈ જટિલ પ્રક્રિયા નથી. માત્ર થોડી મિનિટોમાં તમારી સબસિડી પાત્રતા ચકાસો અને અરજીની તૈયારી કરો.'
                : 'Zero complicated paperwork. Here is how any farmer, village VCE, or agriculture officer can use Setu AI to discover subsidies.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {/* Step 1 */}
            <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative space-y-3 sm:space-y-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-green-600 text-white font-black text-base sm:text-lg flex items-center justify-center shadow-md shadow-emerald-600/30">
                1
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {isGujarati ? '૧. ખેતીની વિગતો દાખલ કરો' : '1. Enter Farm Profile'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {isGujarati
                  ? 'ડેશબોર્ડમાં જઈ તમારું રાજ્ય, જિલ્લો, જમીનનું કદ (વીઘા અથવા હેક્ટર), પાક પ્રકાર અને સામાજિક કેટેગરી (સામાન્ય, OBC, SC, ST) પસંદ કરો.'
                  : 'Open the Farm Dashboard and specify your State, District, landholding size (Bigha / Hectare), crop type, and farmer category.'}
              </p>
              <div className="pt-2">
                <span className="inline-block text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg">
                  ⏱️ Takes only 30 seconds
                </span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative space-y-3 sm:space-y-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-600 text-white font-black text-base sm:text-lg flex items-center justify-center shadow-md shadow-blue-600/30">
                2
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {isGujarati ? '૨. પાત્રતાનું AI વિશ્લેષણ' : '2. Instant AI Evaluation'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {isGujarati
                  ? 'સેતુ AI ૯૨૯+ યોજનાઓના નિયમો સામે તમારી પ્રોફાઇલ સરખાવશે અને તમે કઈ યોજના માટે લાયક છો તેનો સ્પષ્ટ અહેવાલ દર્શાવશે.'
                  : 'The AI rulebook automatically matches your profile against all 929+ schemes and displays exactly why you qualify, with benefit amounts.'}
              </p>
              <div className="pt-2">
                <span className="inline-block text-[11px] font-bold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-lg">
                  🤖 Automated Rule Engine
                </span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative space-y-3 sm:space-y-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white font-black text-base sm:text-lg flex items-center justify-center shadow-md shadow-purple-600/30">
                3
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {isGujarati ? '૩. PDF કિટ ડાઉનલોડ કરો' : '3. Download 1-Click Kit'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {isGujarati
                  ? 'જરૂરી દસ્તાવેજોની ચેકલિસ્ટ (૭/૧૨, ૮-અ, આધાર કાર્ડ, બેંક પાસબુક) સાથે પ્રી-ફિલ્ડ અરજી ફોર્મ PDF એક ક્લિકમાં ડાઉનલોડ કરો.'
                  : 'Generate a ready-to-print application kit containing your required document checklist, eligibility justification, and office submission guide.'}
              </p>
              <div className="pt-2">
                <span className="inline-block text-[11px] font-bold text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-2.5 py-1 rounded-lg">
                  📄 Print Ready for CSC / VCE
                </span>
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative space-y-3 sm:space-y-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-amber-600 to-orange-600 text-white font-black text-base sm:text-lg flex items-center justify-center shadow-md shadow-amber-600/30">
                4
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {isGujarati ? '૪. સત્તાવાર પોર્ટલ પર અરજી' : '4. Direct Portal Submission'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {isGujarati
                  ? 'સેતુ AI માં આપેલી સત્તાવાર પોર્ટલ લિંક પર ક્લિક કરી સીધા સરકારના પોર્ટલ પર જાતે અથવા ગ્રામ પંચાયત VCE દ્વારા ઓનલાઇન અરજી પૂર્ણ કરો.'
                  : 'Click the direct official portal link provided for your state scheme to submit online directly or have your village VCE enter it.'}
              </p>
              <div className="pt-2">
                <span className="inline-block text-[11px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 rounded-lg">
                  ✅ Direct Govt Portal Submission
                </span>
              </div>
            </div>
          </div>

          {/* Quick CTA inside usage guide */}
          <div className="text-center mt-8 sm:mt-12">
            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-emerald-600/25 transition inline-flex items-center justify-center space-x-2"
            >
              <span>{isGujarati ? 'હમણાં જ શરૂ કરો (ડેશબોર્ડ ખોલો) 🌾' : 'Start Now (Open Dashboard) 🌾'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. CORE CAPABILITIES: WHAT TOOLS ARE AVAILABLE             */}
      {/* ========================================================= */}
      <section id="core-features" className="py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/70 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            Platform Capabilities
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white mt-3">
            {isGujarati ? 'સેતુ AI માં ઉપલબ્ધ મુખ્ય ડિજિટલ સાધનો' : 'Comprehensive Tools for Farmers & Village Centers'}
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-400 mt-2">
            {isGujarati
              ? 'યોજના શોધવાથી લઈને મંડી ભાવ અને હવામાન સુધી, ખેડૂત માટે જરૂરી તમામ સાધનો એક જ સ્થળે.'
              : 'Everything an Indian agriculturalist needs in one unified dashboard.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Feature 1 */}
          <div 
            onClick={() => onNavigate('dashboard', 'eligibility')}
            className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-500/50 cursor-pointer transition group"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg sm:text-xl mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
              🎯
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2 flex items-center justify-between">
              <span>{isGujarati ? 'AI પાત્રતા કેલ્ક્યુલેટર' : 'AI Eligibility Calculator'}</span>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition shrink-0" />
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isGujarati
                ? 'તમારી જમીન અને પાકના આધારે સેતુ AI તરત જ નક્કી કરે છે કે તમે કઈ કઈ સબસિડી યોજનાઓ માટે લાયક છો.'
                : 'Rule-by-rule eligibility engine evaluating your landholding, caste category, irrigation type, and crop portfolio.'}
            </p>
          </div>

          {/* Feature 2 */}
          <div 
            onClick={() => onNavigate('dashboard', 'schemes')}
            className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-500/50 cursor-pointer transition group"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-lg sm:text-xl mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
              📚
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2 flex items-center justify-between">
              <span>{isGujarati ? '૯૨૯+ યોજનાઓની ડિરેક્ટરી' : '929+ Scheme Directory'}</span>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition shrink-0" />
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isGujarati
                ? 'કેન્દ્ર અને તમામ રાજ્યોની ખેતી, બાગાયત, પશુપાલન અને કૃષિ ઓજારોની સબસિડીઓ શોધો અને ફિલ્ટર કરો.'
                : 'Browse indexed agricultural schemes with active status, financial subsidy amounts, official department contacts, and direct portal links.'}
            </p>
          </div>

          {/* Feature 3 */}
          <div 
            onClick={() => onNavigate('dashboard', 'chat')}
            className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-500/50 cursor-pointer transition group"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-lg sm:text-xl mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
              💬
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2 flex items-center justify-between">
              <span>{isGujarati ? 'કૃષિ સાથી AI સહાયક' : 'Krishi Sathi AI Voice Assistant'}</span>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition shrink-0" />
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isGujarati
                ? 'તમારી દેશી બોલીમાં બોલીને કે લખીને યોજનાઓ, અરજી પ્રક્રિયા અને સરકારી સહાય અંગે કોઈપણ પ્રશ્ન પૂછો.'
                : 'Ask questions naturally in your native language via voice or text. Get clear answers grounded in verified government circulars.'}
            </p>
          </div>

          {/* Feature 4 */}
          <div 
            onClick={() => onNavigate('dashboard', 'mandi')}
            className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-500/50 cursor-pointer transition group"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-lg sm:text-xl mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
              📊
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2 flex items-center justify-between">
              <span>{isGujarati ? 'લાઈવ APMC મંડી ભાવ & હવામાન' : 'Live APMC Mandi Rates & Weather'}</span>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition shrink-0" />
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isGujarati
                ? 'તમારા જિલ્લાની મંડીઓમાં કપાસ, મગફળી, ઘઉં અને જીરાના તાજા દૈનિક બજાર ભાવ અને હવામાનની આગાહી જુઓ.'
                : 'Real-time market prices from APMC mandis and 7-day hyper-local weather alerts to plan your harvest and market sales.'}
            </p>
          </div>

          {/* Feature 5 */}
          <div 
            onClick={() => onNavigate('dashboard', 'centers')}
            className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-500/50 cursor-pointer transition group"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-lg sm:text-xl mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
              📍
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2 flex items-center justify-between">
              <span>{isGujarati ? 'કૃષિ કેન્દ્ર & CSC લોકેટર' : 'Agri Center & CSC Locator'}</span>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition shrink-0" />
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isGujarati
                ? 'તમારા વિસ્તારના કૃષિ વિજ્ઞાન કેન્દ્રો (KVK), સામાન્ય સેવા કેન્દ્રો (CSC) અને ગ્રામ પંચાયત કચેરીઓ શોધો.'
                : 'Locate certified Krishi Vigyan Kendras (KVK), CSC centers, and soil testing labs near your village with contact numbers.'}
            </p>
          </div>

          {/* Feature 6 */}
          <div 
            onClick={() => onNavigate('dashboard', 'eligibility')}
            className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-500/50 cursor-pointer transition group"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-lg sm:text-xl mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
              📄
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2 flex items-center justify-between">
              <span>{isGujarati ? '૧-ક્લિક પ્રિન્ટેબલ કિટ' : '1-Click Printable Application Kits'}</span>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition shrink-0" />
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isGujarati
                ? 'ગ્રામ પંચાયતના VCE ઓપરેટર અથવા બેંકમાં રજૂ કરવા માટે સંપૂર્ણ તૈયાર પીડીએફ કિટ ડાઉનલોડ કરો.'
                : 'Generate standardized, pre-filled printable application kits ready for submission at your local village panchayat.'}
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 7. FREQUENTLY ASKED QUESTIONS & WEBSITE USAGE FAQ         */}
      {/* ========================================================= */}
      <section id="faq-section" className="py-14 sm:py-20 bg-slate-100/60 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-100/80 dark:bg-emerald-950/70 px-3 py-1 rounded-full border border-emerald-300 dark:border-emerald-800">
              Frequently Asked Questions
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white mt-3">
              {isGujarati ? 'વારંવાર પૂછાતા પ્રશ્નો (FAQ)' : 'Frequently Asked Questions & Usage Guide'}
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-400 mt-2">
              {isGujarati
                ? 'સેતુ AI ના ઉપયોગ અને સબસિડી મેળવવા અંગેના સામાન્ય પ્રશ્નોના જવાબો'
                : 'Clear answers about how Setu AI works, documents required, and application safety.'}
            </p>
          </div>

          <div className="space-y-3 sm:space-y-4">
            {[
              {
                q: isGujarati 
                  ? 'શું સેતુ AI નો ઉપયોગ કરવા માટે કોઈ ફી ચૂકવવી પડે છે?' 
                  : 'Is Setu AI completely free to use?',
                a: isGujarati
                  ? 'ના, સેતુ AI ખેડૂતો માટે ૧૦૦% સંપૂર્ણ મફત છે. કોઈપણ યોજના તપાસવા, પાત્રતા ગણવા કે પીડીએફ કિટ ડાઉનલોડ કરવા માટે એક પણ રૂપિયો ચૂકવવો પડતો નથી.'
                  : 'Yes! Setu AI is 100% free and open for all Indian farmers, village VCEs, and citizens. There are zero subscription charges, registration fees, or hidden costs.'
              },
              {
                q: isGujarati
                  ? 'શું મારે વેબસાઇટ જોવા માટે ખાતું (Account) બનાવવું જરૂરી છે?'
                  : 'Do I need to create an account or sign in to use the platform?',
                a: isGujarati
                  ? 'ના! તમે ડેશબોર્ડમાં સીધા ગેસ્ટ (અતિથિ) તરીકે પ્રવેશીને તમામ યોજનાઓ અને પાત્રતા કેલ્ક્યુલેટર વાપરી શકો છો. જો તમે તમારી જમીનની માહિતી અને મનપસંદ યોજનાઓ સાચવી રાખવા માંગતા હોવ તો મફત રજીસ્ટ્રેશન કરી શકો છો.'
                  : 'No account is mandatory. You can explore all 929+ schemes, test the eligibility calculator, and check mandi rates immediately as a guest. Creating a free account simply saves your farmland details for future visits.'
              },
              {
                q: isGujarati
                  ? 'સરકારી સબસિડીની અરજી માટે સામાન્ય રીતે કયા દસ્તાવેજોની જરૂર પડે છે?'
                  : 'Which documents are usually required to apply for agricultural subsidies?',
                a: isGujarati
                  ? 'મુખ્ય દસ્તાવેજોમાં: (૧) જમીનનો ૭/૧૨ અને ૮-અ ઉતારો, (૨) આધાર કાર્ડ, (૩) બેંક પાસબુક (Aadhaar સાથે લિંક), (૪) જાતિનું પ્રમાણપત્ર (જો લાગુ પડતું હોય), અને (૫) મોબાઈલ નંબર જે આધાર સાથે જોડાયેલ હોય.'
                  : 'Standard documents across central and state schemes include: (1) 7/12 & 8-A Farmland Records / RoR, (2) Aadhaar Card, (3) Aadhaar-seeded Bank Passbook with IFSC, (4) Social category / Caste certificate (if claiming SC/ST/OBC quota), and (5) Active mobile number.'
              },
              {
                q: isGujarati
                  ? 'શું સેતુ AI સીધી સરકારમાં અરજી જમા કરે છે?'
                  : 'Does Setu AI submit the final application directly to the government?',
                a: isGujarati
                  ? 'સેતુ AI એ પાત્રતા વિશ્લેષણ અને કિટ તૈયાર કરતું એન્જિન છે. અંતિમ અરજી સબમિટ કરવા માટે સેતુ AI તમને સંબંધિત સત્તાવાર પોર્ટલ (જેમ કે i-Khedut, PM-KISAN વગેરે) ની સીધી લિંક આપે છે અથવા તમે તમારા ગામના VCE ઓપરેટર પાસે પ્રિન્ટેડ કિટ આપીને અરજી કરાવી શકો છો.'
                  : 'Setu AI functions as your intelligent pre-application adviser and kit generator. For the final statutory submission, we provide direct links to the official government portals (e.g., i-Khedut, PM-KISAN, Agrisnet) or you can submit the printed application kit at your local Gram Panchayat / CSC Kendra.'
              },
              {
                q: isGujarati
                  ? 'મને કોઈ ટેકનિકલ પ્રશ્ન અથવા યોજના વિશે મુશ્કેલી હોય તો કોનો સંપર્ક કરવો?'
                  : 'Who can I contact for help regarding government schemes?',
                a: isGujarati
                  ? 'તમે સેતુ AI માં કૃષિ સાથી AI સહાયકને તમારી ભાષામાં પૂછી શકો છો. ઉપરાંત, ભારત સરકારના કિસાન કોલ સેન્ટર ટોલ-ફ્રી નંબર ૧૮૦૦-૧૮૦-૧૫૫૧ (અથવા ૧૫૫૧) પર ૨૪x૭ નિઃશુલ્ક વાત કરી શકો છો.'
                  : 'You can ask our built-in Krishi Sathi AI assistant anytime in your mother tongue. Additionally, you can dial the Government of India Kisan Call Center toll-free helpline at 1800-180-1551 (or 1551), available 24x7 in 22 languages.'
              }
            ].map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div 
                  key={idx}
                  className={`rounded-2xl transition-all duration-200 overflow-hidden ${
                    isOpen 
                      ? 'bg-white dark:bg-slate-900 border-2 border-emerald-500/70 dark:border-emerald-500/80 shadow-md ring-1 ring-emerald-500/20' 
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full px-4 sm:px-6 py-4 sm:py-5 text-left font-bold text-xs sm:text-base text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center justify-between gap-3 sm:gap-4 cursor-pointer"
                  >
                    <span className={isOpen ? 'text-emerald-700 dark:text-emerald-400 font-extrabold' : ''}>
                      {faq.q}
                    </span>
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400 shrink-0 transform rotate-180 transition-transform" />
                    ) : (
                      <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 shrink-0 transition-transform" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-6 py-4 sm:py-5 border-t border-slate-100 dark:border-slate-800/90 bg-emerald-50/30 dark:bg-slate-950 transition-colors">
                      <div className="flex items-start space-x-2.5 sm:space-x-3">
                        <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 text-[10px] sm:text-xs font-black flex items-center justify-center shrink-0 mt-0.5 border border-emerald-200 dark:border-emerald-800">
                          A
                        </span>
                        <p className="text-xs sm:text-sm md:text-base text-slate-700 dark:text-slate-100 font-medium leading-relaxed">
                          {faq.a}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 8. BOTTOM HERO ACTION BANNER                              */}
      {/* ========================================================= */}
      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 border-2 border-emerald-500/40 rounded-2xl sm:rounded-3xl p-6 sm:p-12 lg:p-14 text-white shadow-2xl relative overflow-hidden text-center space-y-4 sm:space-y-6">
          <div className="max-w-2xl mx-auto space-y-2 sm:space-y-3">
            <span className="px-3 py-1 bg-emerald-500/30 text-emerald-300 border border-emerald-400/50 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider inline-block">
              🌾 National Agritech Welfare Engine
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
              {isGujarati
                ? 'આજે જ તમારા ખેતર માટે મળવાપાત્ર સબસિડીઓ શોધો'
                : 'Ready to Discover Your Eligible Farmland Subsidies?'}
            </h2>
            <p className="text-emerald-100/80 text-xs sm:text-base">
              {isGujarati
                ? 'ઝીરો ખર્ચ, કોઈ એજન્ટ નહીં. સેતુ AI ડેશબોર્ડ ખોલો અને સરકારી કલ્યાણ યોજનાઓનો લાભ મેળવો.'
                : 'Zero fees, zero middlemen. Launch the Setu AI dashboard now and take full advantage of gazetted welfare subsidies.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 pt-2 max-w-md sm:max-w-none mx-auto">
            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-r from-emerald-400 to-green-400 hover:from-emerald-300 hover:to-green-300 text-slate-950 font-black text-xs sm:text-sm md:text-base rounded-2xl shadow-xl transition transform hover:-translate-y-0.5 flex items-center justify-center space-x-2"
            >
              <span>{isGujarati ? 'ખેડૂત ડેશબોર્ડ ખોલો 🚀' : 'Launch Farm Dashboard 🚀'}</span>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            </button>

            <a
              href="tel:1551"
              className="w-full sm:w-auto px-5 sm:px-6 py-3.5 sm:py-4 bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm md:text-base rounded-2xl border border-white/20 transition flex items-center justify-center space-x-2"
            >
              <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Kisan Helpline: 1551</span>
            </a>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 9. PLATFORM FOOTER                                        */}
      {/* ========================================================= */}
      <footer className="bg-slate-900 text-slate-400 py-10 sm:py-12 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-slate-800 pb-6 sm:pb-8">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-white font-extrabold text-base sm:text-lg">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-bold">
                  <Sprout className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <span>Setu AI (સેતુ AI)</span>
              </div>
              <p className="text-slate-400 text-xs max-w-md">
                Empowering every Indian farmer with grounded, authentic agritech welfare intelligence and direct portal access.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
              <a
                href="tel:1551"
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-white border border-slate-700 flex items-center justify-center space-x-2 text-xs"
              >
                <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Kisan Helpline: 1800-180-1551 (1551)</span>
              </a>
              <button
                onClick={() => onNavigate('dashboard')}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs text-center"
              >
                Launch Dashboard 🚀
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-center sm:text-left">
            <p>© 2026 Setu AI. Developed for Indian Farmers. All Scheme Data Grounded in Govt Gazettes.</p>
            <div className="flex items-center space-x-4">
              <a href="https://pmkisan.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">PM-KISAN</a>
              <a href="https://agricoop.nic.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">AgriCoop</a>
              <a href="https://digitalindia.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">Digital India</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

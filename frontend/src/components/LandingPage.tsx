'use client';

import React, { useState } from 'react';
import { 
  Sprout, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Search, 
  FileText, 
  PhoneCall, 
  ExternalLink, 
  Globe, 
  Sun, 
  Moon, 
  TrendingUp, 
  MapPin, 
  Users, 
  Building2, 
  Volume2, 
  Download, 
  Bell, 
  Calendar, 
  ChevronRight, 
  Star, 
  Award, 
  HelpCircle, 
  LogIn, 
  UserPlus, 
  LayoutDashboard,
  Wheat,
  Activity
} from 'lucide-react';
import { UserInfo } from '../lib/types';
import { getText } from '../lib/translations';
import { FALLBACK_SCHEMES } from '../lib/fallbackData';
import { getDirectApplicationFormLink } from '../lib/schemeLinks';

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
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'gujarat' | 'machinery' | 'irrigation' | 'dbt'>('all');

  // Filter schemes for interactive homepage preview
  const filteredSchemes = FALLBACK_SCHEMES.filter(scheme => {
    const matchesSearch = 
      scheme.scheme_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (scheme.benefit && scheme.benefit.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (scheme.state && scheme.state.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    if (selectedCategory === 'gujarat') return scheme.state === 'Gujarat';
    if (selectedCategory === 'machinery') return scheme.scheme_name.toLowerCase().includes('tractor') || scheme.scheme_name.toLowerCase().includes('rotavator');
    if (selectedCategory === 'irrigation') return scheme.scheme_name.toLowerCase().includes('irrigation') || scheme.scheme_name.toLowerCase().includes('drip') || scheme.scheme_name.toLowerCase().includes('pipeline') || scheme.scheme_name.toLowerCase().includes('solar');
    if (selectedCategory === 'dbt') return scheme.scheme_name.toLowerCase().includes('kisan') || scheme.scheme_name.toLowerCase().includes('cow') || scheme.scheme_name.toLowerCase().includes('સહાય');

    return true;
  }).slice(0, 4);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* ========================================================= */}
      {/* 1. TOP CREATIVE NAVIGATION BAR                            */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          {/* Logo & Brand Identity */}
          <div 
            onClick={() => onNavigate('landing')}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 via-green-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/25 group-hover:scale-105 transition-transform">
              <Sprout className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-black text-xl tracking-tight text-slate-900 dark:text-white">
                  Setu AI
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                  સેતુ • सेतु
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                National Agritech Welfare Intelligence Platform
              </p>
            </div>
          </div>

          {/* Center Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center space-x-1 font-semibold text-xs text-slate-700 dark:text-slate-300">
            <button 
              onClick={() => onNavigate('dashboard', 'schemes')}
              className="px-3.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
            >
              📚 929 Schemes Directory
            </button>
            <button 
              onClick={() => onNavigate('dashboard', 'schemes')}
              className="px-3.5 py-2 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-bold transition flex items-center space-x-1"
            >
              <span>🚜 i-Khedut Gujarat</span>
            </button>
            <button 
              onClick={() => onNavigate('dashboard', 'eligibility')}
              className="px-3.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
            >
              🎯 Eligibility Calculator
            </button>
            <button 
              onClick={() => onNavigate('dashboard', 'mandi')}
              className="px-3.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
            >
              📊 Mandi Rates & Weather
            </button>
            <button 
              onClick={() => onNavigate('dashboard', 'chat')}
              className="px-3.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
            >
              💬 AI Krishi Assistant
            </button>
          </nav>

          {/* Right Action Controls: Lang + Theme + Auth */}
          <div className="flex items-center space-x-2.5">
            {/* Theme Toggle */}
            <button
              onClick={onToggleDarkMode}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>

            {/* Language Selector */}
            <div className="flex items-center space-x-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold">
              <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <select
                value={currentLang}
                onChange={(e) => onLanguageChange(e.target.value)}
                className="bg-transparent text-slate-900 dark:text-slate-100 font-bold focus:outline-none cursor-pointer"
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
                <option value="Odia" className="dark:bg-slate-800">ଓଡ଼ିଆ</option>
              </select>
            </div>

            {/* User Auth Buttons or Logged-In Profile Indicator */}
            {currentUser ? (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/25 transition flex items-center space-x-1.5"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Dashboard ({currentUser.full_name || 'Farmer'})</span>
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
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onNavigate('login')}
                  className="px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition flex items-center space-x-1"
                >
                  <LogIn className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Sign In</span>
                </button>
                <button
                  onClick={() => onNavigate('signup')}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/25 transition flex items-center space-x-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register Free 🌾</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* 2. INSPIRING HERO SECTION WITH AGRI AESTHETICS             */}
      {/* ========================================================= */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        {/* Background Atmospheric Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-emerald-500/10 via-green-500/5 to-transparent blur-3xl pointer-events-none" />
        <div className="absolute right-0 top-12 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            {/* Top Innovation Pill Badge */}
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-emerald-100/80 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-300 text-xs font-bold border border-emerald-300/80 dark:border-emerald-700/60 shadow-xs backdrop-blur-sm animate-fade-in">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>
                {currentLang === 'Gujarati'
                  ? 'ભારતનું સર્વપ્રથમ AI કૃષિ કલ્યાણ પ્લેટફોર્મ • 929+ યોજનાઓ & i-Khedut પોર્ટલ'
                  : 'India\'s #1 AI Agricultural Welfare Engine • 929+ Central & State Schemes'}
              </span>
            </div>

            {/* Main Creative Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15] text-slate-900 dark:text-white">
              {currentLang === 'Gujarati' ? (
                <>
                  ખેડૂતોને સરકારી સબસિડી સાથે જોડતો{' '}
                  <span className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 bg-clip-text text-transparent">
                    સૌથી શક્તિશાળી સેતુ
                  </span>
                </>
              ) : (
                <>
                  Empowering Every Indian Farmer with Instant{' '}
                  <span className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-500 bg-clip-text text-transparent">
                    Government Subsidy Intelligence
                  </span>
                </>
              )}
            </h1>

            {/* Sub-headline */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              {currentLang === 'Gujarati'
                ? 'ટ્રેક્ટર સહાય, કાંટાળી તારની વાડ, ડ્રીપ-સ્પ્રિંકલર પિયત, ગાય સહાય અને પીએમ કિસાન યોજનાની ત્વરિત પાત્રતા ચકાસો, 1-ક્લિક PDF કિટ ડાઉનલોડ કરો અને સીધા i-Khedut પોર્ટલ પર અરજી કરો.'
                : 'Discover eligible Central and Gujarat subsidies in seconds. Calculate exact rule-by-rule benefits, generate 1-click printable application kits for CSC Kendras, and apply directly on official portals.'}
            </p>

            {/* Interactive Hero Search Bar */}
            <div className="max-w-2xl mx-auto pt-2">
              <div className="relative flex items-center bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-slate-950/60 border-2 border-emerald-500/40 p-2">
                <Search className="w-5 h-5 text-emerald-600 dark:text-emerald-400 ml-3 shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={
                    currentLang === 'Gujarati'
                      ? 'યોજના અથવા સાધન શોધો (દા.ત. ટ્રેક્ટર, તારની વાડ, ડ્રીપ, ગાય સહાય, રાજકોટ)...'
                      : 'Search scheme or equipment (e.g. tractor, wire fencing, solar pump, drip, subsidy)...'
                  }
                  className="w-full bg-transparent px-3 py-2.5 text-sm sm:text-base font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                />
                <button
                  onClick={() => onNavigate('dashboard', 'schemes')}
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition shrink-0 flex items-center space-x-1.5"
                >
                  <span>Search</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Suggestion Pills */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs">
                <span className="text-slate-400 font-semibold">Popular:</span>
                {['Tractor Sahay 🚜', 'Wire Fencing 🛡️', 'Drip Irrigation 💧', 'Gau Mata Sahay 🐄', 'Solar Pump ☀️'].map(tag => (
                  <button
                    key={tag}
                    onClick={() => {
                      setSearchTerm(tag.split(' ')[0]);
                      onNavigate('dashboard', 'schemes');
                    }}
                    className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4">
              <button
                onClick={() => onNavigate('dashboard', 'eligibility')}
                className="w-full sm:w-auto px-7 py-4 bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-sm sm:text-base rounded-2xl shadow-xl shadow-emerald-600/30 transition transform hover:-translate-y-0.5 flex items-center justify-center space-x-2"
              >
                <span>{currentLang === 'Gujarati' ? 'તમારી પાત્રતા ચકાસો 🎯' : 'Check My Eligibility 🎯'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => onNavigate('dashboard', 'schemes')}
                className="w-full sm:w-auto px-6 py-4 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-800 dark:text-slate-100 font-bold text-sm sm:text-base rounded-2xl border-2 border-slate-200 dark:border-slate-800 shadow-md transition flex items-center justify-center space-x-2"
              >
                <span>🚜 i-Khedut Gujarat Portal</span>
              </button>

              {!currentUser && (
                <button
                  onClick={() => onNavigate('signup')}
                  className="w-full sm:w-auto px-6 py-4 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 text-emerald-900 dark:text-emerald-300 font-bold text-sm sm:text-base rounded-2xl border border-emerald-300 dark:border-emerald-700 transition flex items-center justify-center space-x-2"
                >
                  <UserPlus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{currentLang === 'Gujarati' ? 'ખેડૂત રજીસ્ટ્રેશન 🌾' : 'Farmer Sign Up 🌾'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. LIVE PLATFORM METRICS RIBBON                           */}
      {/* ========================================================= */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-x divide-slate-200 dark:divide-slate-800">
            <div>
              <span className="block text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">929+</span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 block">
                {currentLang === 'Gujarati' ? 'કેન્દ્ર અને રાજ્ય યોજનાઓ' : 'Central & State Schemes'}
              </span>
            </div>
            <div>
              <span className="block text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">₹14.8 Cr+</span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 block">
                {currentLang === 'Gujarati' ? 'મળવાપાત્ર સબસિડી મૂલ્ય' : 'Financial Subsidy Evaluated'}
              </span>
            </div>
            <div>
              <span className="block text-2xl sm:text-3xl font-black text-purple-600 dark:text-purple-400">1,420+</span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 block">
                {currentLang === 'Gujarati' ? 'ખેડૂત દર્શકો & મુલાકાતીઓ' : 'Active Farmer Viewers'}
              </span>
            </div>
            <div>
              <span className="block text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400">100% Free</span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 block">
                {currentLang === 'Gujarati' ? 'અધિકૃત સરકારી માહિતી' : 'Govt Grounded & No Agent Fees'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. GUJARAT i-KHEDUT PORTAL SPOTLIGHT                      */}
      {/* ========================================================= */}
      <section className="py-16 bg-gradient-to-b from-slate-50 via-emerald-950/20 to-slate-50 dark:from-slate-950 dark:via-emerald-950/40 dark:to-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 border-2 border-emerald-500/50 rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div className="space-y-4 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3.5 py-1 bg-emerald-500/30 text-emerald-300 border border-emerald-400/50 rounded-full text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5">
                    <span>🚜</span>
                    <span>i-Khedut Gujarat Special Integration</span>
                  </span>
                  <span className="px-3 py-1 bg-amber-400/20 text-amber-300 border border-amber-400/30 rounded-md text-xs font-semibold">
                    ikhedut.gujarat.gov.in
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
                  {currentLang === 'Gujarati' 
                    ? 'ગુજરાત સરકારનું આઈ-ખેડૂત સબસિડી પોર્ટલ હવે Setu AI સાથે'
                    : 'Official i-Khedut Portal Integrated for Gujarat Farmers'}
                </h2>

                <p className="text-emerald-100/90 text-sm sm:text-base leading-relaxed">
                  {currentLang === 'Gujarati'
                    ? 'તમારા 7/12 અને 8-અ ઉતારા મુજબ ટ્રેક્ટર સબસિડી, કાંટાળી તારની વાડ, GGRC ડ્રીપ પિયત, દેશી ગાય નિભાવ અને પાણીની પાઇપલાઇન યોજનાઓનું ત્વરિત વિશ્લેષણ મેળવો. જાતે અથવા તમારા ગામના VCE ઓપરેટર દ્વારા 1-ક્લિકમાં અરજી કરો.'
                    : 'Instant access to all Gujarat agriculture, horticulture, dairy, and farm equipment subsidies. Check eligibility using 7/12 land records and apply directly with zero middlemen.'}
                </p>

                {/* Gujarat Key Scheme Tags */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 text-xs font-semibold text-emerald-200">
                  <div className="p-2.5 rounded-xl bg-emerald-900/60 border border-emerald-700/60 flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>ટ્રેક્ટર સહાય (SMAM)</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-900/60 border border-emerald-700/60 flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>કાંટાળી તારની વાડ (₹2 Lakh)</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-900/60 border border-emerald-700/60 flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>GGRC ડ્રીપ પિયત (80%)</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-900/60 border border-emerald-700/60 flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>દેશી ગાય નિભાવ (₹10,800)</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-900/60 border border-emerald-700/60 flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>પાણીની પાઇપલાઇન સહાય</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-900/60 border border-emerald-700/60 flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>રોટાવેટર & ઓજારો</span>
                  </div>
                </div>
              </div>

              {/* Action Sidecard */}
              <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl w-full lg:w-80 shrink-0 space-y-4 text-center">
                <span className="text-3xl block">🌾</span>
                <h3 className="font-bold text-base text-white">
                  {currentLang === 'Gujarati' ? 'સીધા i-Khedut પોર્ટલ પર જાઓ' : 'Direct Official Portal Link'}
                </h3>
                <p className="text-xs text-emerald-200">
                  {currentLang === 'Gujarati'
                    ? 'અધિકૃત અરજી ફોર્મ સબમિશન માટે સીધી લિંક'
                    : 'Direct URL to official scheme application form'}
                </p>
                <a
                  href="https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 bg-gradient-to-r from-emerald-400 to-green-400 hover:from-emerald-300 hover:to-green-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center justify-center space-x-2"
                >
                  <span>i-Khedut પર અરજી કરો 🚜</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  onClick={() => onNavigate('dashboard', 'schemes')}
                  className="w-full py-2.5 px-4 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition"
                >
                  View All Gujarat Schemes in Setu AI ↗
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. INTERACTIVE SCHEMES PREVIEW GRID                       */}
      {/* ========================================================= */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {currentLang === 'Gujarati' ? 'લોકપ્રિય સરકારી સબસિડી યોજનાઓ' : 'Featured High-Subsidy Schemes'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Top evaluated welfare schemes with high financial subsidies and active deadlines.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All Schemes' },
              { id: 'gujarat', label: '🚜 Gujarat i-Khedut' },
              { id: 'machinery', label: 'Tractors & Tools' },
              { id: 'irrigation', label: 'Drip & Solar' },
              { id: 'dbt', label: 'Direct Cash DBT' },
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setSelectedCategory(f.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  selectedCategory === f.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scheme Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredSchemes.map((scheme) => (
            <div
              key={scheme.scheme_id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md hover:border-emerald-400 dark:hover:border-emerald-600 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center space-x-2 text-xs">
                    <span className="font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                      📍 {scheme.state}
                    </span>
                    <span className="text-slate-400 truncate max-w-[180px]">
                      {scheme.department || 'Govt Department'}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                    Active Portal
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2 leading-snug">
                  {scheme.scheme_name}
                </h3>

                {scheme.benefit && (
                  <div className="bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 p-3 rounded-xl mb-4">
                    <span className="text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-400 block mb-0.5">
                      Financial Subsidy / Benefit:
                    </span>
                    <p className="text-xs font-semibold text-emerald-950 dark:text-emerald-200">
                      {scheme.benefit}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 gap-2">
                <button
                  onClick={() => onNavigate('dashboard', 'eligibility')}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center space-x-1"
                >
                  <span>Check My Eligibility 🎯</span>
                </button>

                <a
                  href={getDirectApplicationFormLink(scheme.scheme_name, scheme.application_link, scheme.state)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center space-x-1"
                >
                  <span>{scheme.state === 'Gujarat' ? 'Apply on i-Khedut 🚜' : 'Apply Official ↗'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* View All Schemes CTA */}
        <div className="text-center mt-10">
          <button
            onClick={() => onNavigate('dashboard', 'schemes')}
            className="px-8 py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-sm rounded-2xl shadow-md transition inline-flex items-center space-x-2"
          >
            <span>Browse Complete Directory of 929 Schemes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. HOW SETU AI WORKS (3 SIMPLE STEPS)                     */}
      {/* ========================================================= */}
      <section className="py-16 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Simple 3-Step Process
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
              {currentLang === 'Gujarati' ? 'સેતુ AI કેવી રીતે કાર્ય કરે છે?' : 'How Setu AI Works for You'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Zero complicated paperwork. Get exact answers tailored to your farmland in under 60 seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 relative space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white font-black text-lg flex items-center justify-center shadow-md shadow-emerald-600/30">
                1
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {currentLang === 'Gujarati' ? '૧. ખેતીની વિગતો દાખલ કરો' : '1. Enter Basic Farm Details'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {currentLang === 'Gujarati'
                  ? 'તમારું રાજ્ય (ગુજરાત), જિલ્લો, જમીનનું ક્ષેત્રફળ (વીઘા/હેક્ટર) અને જાતિ દાખલ કરો.'
                  : 'Specify your state (Gujarat), district, landholding size (Bigha or Hectares), and social category.'}
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 relative space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-black text-lg flex items-center justify-center shadow-md shadow-blue-600/30">
                2
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {currentLang === 'Gujarati' ? '૨. AI ૯૨૯+ યોજનાઓ ચકાસે છે' : '2. AI Evaluates 929+ Rules'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {currentLang === 'Gujarati'
                  ? 'સરકારી ગેઝેટ મુજબ તમે કઈ કઈ સબસિડી માટે લાયક છો તેનું સ્પષ્ટ કારણ સાથે મૂલ્યાંકન થાય છે.'
                  : 'Instant matching against gazetted scheme rules. See exact monetary benefits and why you qualify.'}
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 relative space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white font-black text-lg flex items-center justify-center shadow-md shadow-purple-600/30">
                3
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {currentLang === 'Gujarati' ? '૩. ૧-ક્લિકમાં અરજી અથવા PDF' : '3. 1-Click Apply or Print Kit'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {currentLang === 'Gujarati'
                  ? 'i-Khedut પોર્ટલ પર સીધી ઓનલાઇન અરજી કરો અથવા ગ્રામ પંચાયત VCE માટે PDF કિટ પ્રિન્ટ કરો.'
                  : 'Apply directly on the i-Khedut / Central portal or take the ready-to-submit PDF kit to your Gram Panchayat VCE.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 7. FOOTER                                                 */}
      {/* ========================================================= */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-slate-800 pb-8">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-white font-extrabold text-lg">
                <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-bold">
                  <Sprout className="w-5 h-5" />
                </div>
                <span>Setu AI (સેતુ AI)</span>
              </div>
              <p className="text-slate-400 text-xs max-w-md">
                Empowering every Indian farmer with grounded, authentic agritech welfare intelligence and direct portal access.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="tel:1551"
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-white border border-slate-700 flex items-center space-x-2"
              >
                <PhoneCall className="w-4 h-4 text-emerald-400" />
                <span>Kisan Helpline: 1800-180-1551 (1551)</span>
              </a>
              <button
                onClick={() => onNavigate('dashboard')}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
              >
                Launch Dashboard 🚀
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500">
            <p>© 2026 Setu AI. Developed for Indian Farmers. All Scheme Data Grounded in Govt Gazettes.</p>
            <div className="flex items-center space-x-4">
              <a href="https://ikhedut.gujarat.gov.in" target="_blank" rel="noreferrer" className="hover:text-white transition">i-Khedut Gujarat</a>
              <a href="https://pmkisan.gov.in" target="_blank" rel="noreferrer" className="hover:text-white transition">PM-KISAN</a>
              <a href="https://anyror.gujarat.gov.in" target="_blank" rel="noreferrer" className="hover:text-white transition">AnyRoR</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

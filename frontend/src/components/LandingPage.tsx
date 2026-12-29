'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  Sprout,
  CheckCircle2,
  ArrowRight,
  PhoneCall,
  Sun,
  Moon,
  ChevronDown,
  LogIn,
  UserPlus,
  LayoutDashboard,
  BookOpen,
  ArrowUpRight,
  Menu,
  X,
  Share2,
  Landmark,
  ShieldCheck,
  Languages,
  Target,
  MessageSquare,
  BarChart3,
  MapPin,
  FileText,
  Clock,
  Cpu,
  FileCheck2,
  Compass,
  ScanLine,
  Check,
} from 'lucide-react';
import { UserInfo } from '../lib/types';
import { INDIAN_STATES } from '../lib/fallbackData';
import { getStatePortalInfo } from '../lib/regionalLocation';
import { SITE_URL, buildWhatsAppShareUrl } from '../lib/schemeLinks';
import { toSlug } from '../lib/seoSlugs';
import { LanguageSelector } from './LanguageSelector';
import { getText } from '../lib/translations';

const ReviewsSection = dynamic(
  () => import('./ReviewsSection').then((m) => m.ReviewsSection),
  { ssr: false }
);

interface LandingPageProps {
  currentLang: string;
  onLanguageChange: (lang: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  currentUser: UserInfo | null;
  onNavigate: (page: 'landing' | 'login' | 'signup' | 'dashboard', tab?: string) => void;
  onLogout: () => void;
}

const INSTANT_DEMO_ACTIONS = [
  { href: '/?tab=chat', icon: MessageSquare, key: 'lp_demo_chat' },
  { href: '/crop-soil-doctor', icon: ScanLine, key: 'lp_demo_crop' },
  { href: '/schemes', icon: BookOpen, key: 'lp_demo_schemes' },
  { href: '/mandi', icon: BarChart3, key: 'lp_demo_mandi' },
];

const NAV_SECTIONS = [
  { href: '#about-platform', key: 'lp_nav_overview' },
  { href: '#how-to-use', key: 'lp_nav_workflow' },
  { href: '#core-features', key: 'lp_nav_modules' },
  { href: '#reviews-section', key: 'lp_nav_reviews' },
  { href: '#faq-section', key: 'lp_nav_faq' },
];

const TRUST_METRICS = [
  { value: '990+', labelKey: 'lp_m1_label', subKey: 'lp_m1_sub' },
  { value: '36', labelKey: 'lp_m2_label', subKey: 'lp_m2_sub' },
  { value: '11', labelKey: 'lp_m3_label', subKey: 'lp_m3_sub' },
  { value: '₹0', labelKey: 'lp_m4_label', subKey: 'lp_m4_sub' },
];

const PLATFORM_PILLARS = [
  {
    icon: Landmark,
    accent: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/70 border-emerald-200/80 dark:border-emerald-800/70',
    titleKey: 'lp_p1_title',
    descKey: 'lp_p1_desc',
    badgeKey: 'lp_p1_badge',
  },
  {
    icon: ShieldCheck,
    accent: 'text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/70 border-sky-200/80 dark:border-sky-800/70',
    titleKey: 'lp_p2_title',
    descKey: 'lp_p2_desc',
    badgeKey: 'lp_p2_badge',
  },
  {
    icon: Languages,
    accent: 'text-violet-700 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/70 border-violet-200/80 dark:border-violet-800/70',
    titleKey: 'lp_p3_title',
    descKey: 'lp_p3_desc',
    badgeKey: 'lp_p3_badge',
  },
];

const HOW_TO_STEPS = [
  { step: '01', icon: Clock, titleKey: 'lp_s1_title', descKey: 'lp_s1_desc', metaKey: 'lp_s1_meta' },
  { step: '02', icon: Cpu, titleKey: 'lp_s2_title', descKey: 'lp_s2_desc', metaKey: 'lp_s2_meta' },
  { step: '03', icon: FileCheck2, titleKey: 'lp_s3_title', descKey: 'lp_s3_desc', metaKey: 'lp_s3_meta' },
  { step: '04', icon: Compass, titleKey: 'lp_s4_title', descKey: 'lp_s4_desc', metaKey: 'lp_s4_meta' },
];

const CORE_FEATURES = [
  {
    href: '/eligibility-calculator',
    icon: Target,
    tag: 'Rules + 7/12 OCR',
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-800/70',
    titleKey: 'lp_f1_title',
    descKey: 'lp_f1_desc',
  },
  {
    href: '/schemes',
    icon: BookOpen,
    tag: '990+ Schemes',
    iconBg: 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-400 border-blue-200/80 dark:border-blue-800/70',
    titleKey: 'lp_f2_title',
    descKey: 'lp_f2_desc',
  },
  {
    href: '/?tab=chat',
    icon: MessageSquare,
    tag: 'Hybrid FAISS RAG',
    iconBg: 'bg-violet-50 dark:bg-violet-950/70 text-violet-700 dark:text-violet-400 border-violet-200/80 dark:border-violet-800/70',
    titleKey: 'lp_f3_title',
    descKey: 'lp_f3_desc',
  },
  {
    href: '/mandi',
    icon: BarChart3,
    tag: 'Daily APMC + PMFBY',
    iconBg: 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 border-amber-200/80 dark:border-amber-800/70',
    titleKey: 'lp_f4_title',
    descKey: 'lp_f4_desc',
  },
  {
    href: '/kvk-csc-locator',
    icon: MapPin,
    tag: 'All 36 States & PINs',
    iconBg: 'bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-400 border-teal-200/80 dark:border-teal-800/70',
    titleKey: 'lp_f5_title',
    descKey: 'lp_f5_desc',
  },
  {
    href: '/?tab=documents',
    icon: FileText,
    tag: 'Checklist & Portals',
    iconBg: 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-400 border-rose-200/80 dark:border-rose-800/70',
    titleKey: 'lp_f6_title',
    descKey: 'lp_f6_desc',
  },
];

const FAQ_ITEMS = [
  { qKey: 'lp_q1', aKey: 'lp_a1' },
  { qKey: 'lp_q2', aKey: 'lp_a2' },
  { qKey: 'lp_q3', aKey: 'lp_a3' },
  { qKey: 'lp_q4', aKey: 'lp_a4' },
  { qKey: 'lp_q5', aKey: 'lp_a5' },
];

const FOOTER_LINKS = [
  { href: 'https://pmkisan.gov.in', label: 'PM-KISAN' },
  { href: 'https://agriwelfare.gov.in/', label: 'AgriWelfare' },
  { href: 'https://digitalindia.gov.in', label: 'Digital India' },
];

const LAND_PRESETS = [
  { label: 'Small (< 1 Ha)', value: 0.8 },
  { label: 'Marginal (1.5 Ha)', value: 1.5 },
  { label: 'Medium (3 Ha)', value: 3.0 },
  { label: 'Landless / Dairy', value: 0 },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  currentLang,
  onLanguageChange,
  isDarkMode,
  onToggleDarkMode,
  currentUser,
  onNavigate,
  onLogout,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [quickState, setQuickState] = useState<string>('Gujarat');
  const [quickLandHa, setQuickLandHa] = useState<number>(1.5);

  const quickPortal = getStatePortalInfo(quickState);
  const quickStateSlug = toSlug(quickState);
  const quickMatchCount = quickLandHa === 0 ? 18 : quickLandHa <= 2 ? 52 : 34;

  const toggleFaq = (index: number) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  return (
    <div className="min-h-screen bg-[#fafaf9] dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors duration-200 overflow-x-hidden">
      {/* 1. NAVIGATION BAR */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('landing');
            }}
            className="flex items-center space-x-2.5 cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-700 dark:bg-emerald-600 flex items-center justify-center text-white shadow-sm">
              <Sprout className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-baseline space-x-1.5">
                <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white leading-none">
                  Setu AI
                </span>
                <span className="hidden sm:inline text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  સેતુ • सेतु
                </span>
              </div>
              <span className="hidden md:block text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                {getText('lp_tagline', currentLang)}
              </span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center space-x-1 text-[13px] font-medium text-slate-600 dark:text-slate-300">
            {NAV_SECTIONS.map((nav) => (
              <a
                key={nav.href}
                href={nav.href}
                className="px-3.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white transition"
              >
                {getText(nav.key, currentLang)}
              </a>
            ))}
          </nav>

          <div className="flex items-center space-x-2">
            <button
              onClick={onToggleDarkMode}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <LanguageSelector currentLang={currentLang} onLanguageChange={onLanguageChange} variant="compact" />

            <div className="hidden sm:flex items-center space-x-2 pl-1">
              {currentUser ? (
                <>
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-sm transition flex items-center space-x-1.5"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[110px]">{currentUser.full_name || 'Dashboard'}</span>
                  </button>
                  <button
                    onClick={onLogout}
                    className="px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg transition"
                  >
                    {getText('sb_sign_out', currentLang)}
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => onNavigate('login')}
                    className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                  >
                    {getText('sign_in', currentLang)}
                  </button>
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-sm transition flex items-center space-x-1.5 whitespace-nowrap"
                  >
                    <span>{getText('lp_open_app', currentLang)}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {NAV_SECTIONS.map((nav) => (
                <a
                  key={nav.href}
                  href={nav.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  {getText(nav.key, currentLang)}
                </a>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('dashboard');
                }}
                className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs rounded-lg flex items-center justify-center space-x-2"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>{getText('lp_open_workspace', currentLang)}</span>
              </button>

              {!currentUser ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('login');
                    }}
                    className="py-2 px-3 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs rounded-lg flex items-center justify-center space-x-1.5"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{getText('sign_in', currentLang)}</span>
                  </button>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('signup');
                    }}
                    className="py-2 px-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-xs rounded-lg flex items-center justify-center space-x-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{getText('lp_register', currentLang)}</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full py-2 text-rose-600 font-semibold text-xs rounded-lg text-center"
                >
                  {getText('sb_sign_out', currentLang)}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 2. FLAGSHIP SPLIT HERO WITH LIVE WORKSPACE PREVIEW */}
      <section className="relative pt-12 pb-16 sm:pt-16 sm:pb-20 border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0b101b] overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.35] dark:opacity-[0.15]"
          style={{
            backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-xs font-semibold border border-emerald-200/90 dark:border-emerald-800/70 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                <span>
                  {getText('lp_hero_pill', currentLang)}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.1] text-slate-900 dark:text-white">
                {getText('lp_hero_h1_pre', currentLang)}{' '}
                <span className="text-emerald-700 dark:text-emerald-400">
                  {getText('lp_hero_h1_hi', currentLang)}
                </span>
              </h1>

              <p className="text-sm sm:text-base md:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                {getText('lp_hero_sub', currentLang)}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
                <Link
                  href="/eligibility-calculator"
                  className="px-6 py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm rounded-xl shadow-sm hover:shadow transition flex items-center justify-center space-x-2"
                >
                  <span>{getText('lp_cta_check', currentLang)}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>

                <a
                  href="#how-to-use"
                  className="px-5 py-3.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-sm rounded-xl border border-slate-300 dark:border-slate-700 shadow-xs transition flex items-center justify-center space-x-2"
                >
                  <BookOpen className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                  <span>{getText('lp_cta_how', currentLang)}</span>
                </a>

                {!currentUser && (
                  <button
                    onClick={() => onNavigate('signup')}
                    className="px-4 py-3.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-sm rounded-xl transition flex items-center justify-center space-x-1.5"
                  >
                    <UserPlus className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>{getText('lp_cta_create', currentLang)}</span>
                  </button>
                )}
              </div>

              {/* Instant Global Demo Strip */}
              <div className="pt-2">
                <div className="inline-flex flex-col sm:flex-row items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {getText('lp_demo_label', currentLang)}
                  </span>
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {INSTANT_DEMO_ACTIONS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-200 hover:text-emerald-800 dark:hover:text-emerald-300 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition flex items-center space-x-1.5 shadow-2xs"
                        >
                          <Icon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                          <span>{getText(item.key, currentLang)}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Interactive Quick-Finder Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_12px_36px_-12px_rgba(15,23,42,0.12)] dark:shadow-none overflow-hidden">
                {/* Preview Header Bar */}
                <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                      10-Second Subsidy Finder • {quickState}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-100/80 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 shrink-0">
                    ~{quickMatchCount} Matched
                  </span>
                </div>

                {/* Interactive State & Land Picker */}
                <div className="p-4 sm:p-5 space-y-3.5">
                  <div className="space-y-2.5">
                    <div>
                      <label htmlFor="hero-quick-state" className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                        Select Your State
                      </label>
                      <select
                        id="hero-quick-state"
                        value={quickState}
                        onChange={(e) => setQuickState(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                        Landholding Size
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {LAND_PRESETS.map((preset) => {
                          const active = quickLandHa === preset.value;
                          return (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() => setQuickLandHa(preset.value)}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition text-left ${
                                active
                                  ? 'bg-emerald-700 text-white border-emerald-700'
                                  : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Live State-Aware Highlight */}
                  <Link
                    href={`/schemes/${quickStateSlug}`}
                    className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/70 flex items-start justify-between gap-3 hover:border-emerald-500 transition block"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        {quickPortal.shortLabel} + Central DBT
                      </span>
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {quickState} Farmer Subsidies &amp; Grants
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                        Docs: {quickPortal.docHint}
                      </p>
                    </div>
                    <span className="inline-flex items-center space-x-1 px-2 py-1 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[11px] font-semibold shrink-0">
                      <Check className="w-3 h-3" />
                      <span>View</span>
                    </span>
                  </Link>

                  <div className="space-y-2">
                    <Link
                      href={`/eligibility-calculator?state=${encodeURIComponent(quickState)}&land=${quickLandHa}`}
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center space-x-1.5 shadow-xs transition"
                    >
                      <span>See My {quickState} Eligible Schemes</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href={`/mandi/${quickStateSlug}`}
                        className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 hover:border-emerald-500/60 text-center transition text-[11px] font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-center space-x-1"
                      >
                        <BarChart3 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span>{quickState} Mandi</span>
                      </Link>
                      <a
                        href={buildWhatsAppShareUrl(
                          `🌾 Check ${quickState} government farmer subsidies & APMC Mandi rates free on Setu AI:\n${SITE_URL}/schemes/${quickStateSlug}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-center transition text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 flex items-center justify-center space-x-1"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share {quickState}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TRUST METRICS RIBBON */}
      <section className="border-b border-slate-200/80 dark:border-slate-800/80 bg-[#fafaf9] dark:bg-[#090d16] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center md:text-left md:divide-x divide-slate-200 dark:divide-slate-800">
            {TRUST_METRICS.map((m, i) => (
              <div key={m.value} className={i > 0 ? 'md:pl-8' : ''}>
                <span className="block text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {m.value}
                </span>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 mt-1 block">
                  {getText(m.labelKey, currentLang)}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                  {getText(m.subKey, currentLang)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PLATFORM INTRODUCTION */}
      <section id="about-platform" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            {getText('lp_arch_eyebrow', currentLang)}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
            {getText('lp_arch_title', currentLang)}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2.5 leading-relaxed">
            {getText('lp_arch_sub', currentLang)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLATFORM_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.titleKey}
                className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.05)] hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${pillar.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {getText(pillar.titleKey, currentLang)}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {getText(pillar.descKey, currentLang)}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 mr-1.5 shrink-0" />
                  <span>{getText(pillar.badgeKey, currentLang)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. HOW TO USE SECTION */}
      <section id="how-to-use" className="py-16 sm:py-20 bg-white dark:bg-[#0b101b] border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
                {getText('lp_wf_eyebrow', currentLang)}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
                {getText('lp_wf_title', currentLang)}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
                {getText('lp_wf_sub', currentLang)}
              </p>
            </div>
            <button
              onClick={() => onNavigate('dashboard')}
              className="self-start md:self-auto px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs sm:text-sm rounded-xl transition inline-flex items-center space-x-2 shrink-0"
            >
              <span>{getText('lp_open_ws_short', currentLang)}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_TO_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-[#fafaf9] dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4 shadow-2xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono text-emerald-800 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/80 px-2.5 py-1 rounded-md border border-emerald-200/80 dark:border-emerald-800/70">
                        {getText('lp_step_word', currentLang)} {item.step}
                      </span>
                      <Icon className="w-4 h-4 text-slate-400" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {getText(item.titleKey, currentLang)}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {getText(item.descKey, currentLang)}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {getText(item.metaKey, currentLang)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CORE CAPABILITIES */}
      <section id="core-features" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            {getText('lp_mod_eyebrow', currentLang)}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
            {getText('lp_mod_title', currentLang)}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
            {getText('lp_mod_sub', currentLang)}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CORE_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <Link
                key={feat.href + feat.titleKey}
                href={feat.href}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.04)] hover:shadow-md hover:-translate-y-0.5 hover:border-emerald-600/50 dark:hover:border-emerald-500/60 transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${feat.iconBg}`}>
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {feat.tag}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5 flex items-center justify-between">
                    <span>{getText(feat.titleKey, currentLang)}</span>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition shrink-0" />
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {getText(feat.descKey, currentLang)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 7. FAQ SECTION */}
      <section id="faq-section" className="py-16 sm:py-20 bg-white dark:bg-[#0b101b] border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              {getText('lp_nav_faq', currentLang)}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
              {getText('lp_faq_title', currentLang)}
            </h2>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="py-4 sm:py-5">
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full text-left font-semibold text-sm sm:text-base text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span>{getText(faq.qKey, currentLang)}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-emerald-700 dark:text-emerald-400' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pr-6">
                      {getText(faq.aKey, currentLang)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7.5 USER REVIEWS & FEEDBACK */}
      <ReviewsSection currentLang={currentLang} />

      {/* 8. BOTTOM CALLOUT */}
      <section className="py-14 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 dark:bg-slate-900 border border-slate-800 rounded-2xl p-8 sm:p-12 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-lg">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              {getText('lp_callout_eyebrow', currentLang)}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {getText('lp_callout_title', currentLang)}
            </h2>
            <p className="text-slate-300 text-sm">
              {getText('lp_callout_sub', currentLang)}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl transition flex items-center justify-center space-x-2"
            >
              <span>{getText('lp_callout_btn', currentLang)}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <a
              href="tel:1551"
              className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm rounded-xl border border-slate-700 transition flex items-center justify-center space-x-2"
            >
              <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{getText('lp_helpline_1551', currentLang)}</span>
            </a>
          </div>
        </div>
      </section>

      {/* 9. FOOTER */}
      <footer className="bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400 py-10 border-t border-slate-200 dark:border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-6">
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2 text-slate-900 dark:text-white font-bold text-base">
                <div className="w-7 h-7 rounded-lg bg-emerald-700 flex items-center justify-center text-white">
                  <Sprout className="w-4 h-4" />
                </div>
                <span>Setu AI</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-xs max-w-md">
                Transparent agritech welfare intelligence grounded in Indian Central & State gazettes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={buildWhatsAppShareUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-semibold flex items-center space-x-1.5 transition"
              >
                <Share2 className="w-3.5 h-3.5 shrink-0" />
                <span>{getText('share_btn', currentLang)}</span>
              </a>
              <a
                href="tel:1551"
                className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 flex items-center space-x-1.5 font-medium"
              >
                <PhoneCall className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>Kisan Helpline: 1800-180-1551</span>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-200 dark:border-slate-800 pb-4">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Tools &amp; Directories:</span>
            <Link href="/eligibility-calculator" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Eligibility Calculator</Link>
            <Link href="/schemes" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition font-semibold text-emerald-700 dark:text-emerald-400">All 990+ Schemes</Link>
            <Link href="/mandi" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">APMC Mandi Rates</Link>
            <Link href="/crop-soil-doctor" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">AI Crop &amp; Soil Doctor</Link>
            <Link href="/kvk-csc-locator" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">KVK &amp; CSC Locator</Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-200 dark:border-slate-800 pb-4">
            <span className="font-semibold text-slate-700 dark:text-slate-300">State Portals &amp; APMC Mandi:</span>
            <Link href="/schemes/gujarat" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Gujarat (i-Khedut)</Link>
            <Link href="/schemes/maharashtra" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Maharashtra (MahaDBT)</Link>
            <Link href="/schemes/rajasthan" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Rajasthan (RajKisan)</Link>
            <Link href="/schemes/uttar-pradesh" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Uttar Pradesh</Link>
            <Link href="/schemes/punjab" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Punjab</Link>
            <Link href="/schemes/all-india" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">All India Central</Link>
            <Link href="/mandi/rajkot-apmc-bhav" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Rajkot APMC Bhav</Link>
            <Link href="/mandi/unjha-apmc-bhav" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Unjha APMC Bhav</Link>
            <Link href="/mandi/gondal-apmc-bhav" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Gondal APMC Bhav</Link>
            <Link href="/mandi/surat-apmc-bhav" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Surat APMC Bhav</Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-200 dark:border-slate-800 pb-4">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Popular Schemes:</span>
            <Link href="/schemes/pm-kisan" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">PM-KISAN</Link>
            <Link href="/schemes/pmfby" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">PMFBY Crop Insurance</Link>
            <Link href="/schemes/gujarat-ikhedut-yojana" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Gujarat i-Khedut Yojana</Link>
            <Link href="/schemes/mahadbt" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Maharashtra MahaDBT</Link>
            <Link href="/schemes/kisan-credit-card" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Kisan Credit Card (KCC)</Link>
            <Link href="/schemes/soil-health-card" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Soil Health Card</Link>
            <Link href="/schemes/pm-kusum" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">PM-KUSUM Solar Pump</Link>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <p>© 2026 Setu AI. Built for Indian Farmers. Grounded in Government Gazettes.</p>
            <div className="flex items-center space-x-4">
              {FOOTER_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-slate-900 dark:hover:text-white transition"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

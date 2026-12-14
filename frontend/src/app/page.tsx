'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { UserProfile, EligibilityResponse, UserInfo } from '../lib/types';
import { checkBackendHealth, checkEligibility, getStoredAuth, logoutSession, getCurrentUser, trackAppVisit, trackEligibilityEvaluation } from '../lib/api';
import { getText, ensureLanguageLoaded } from '../lib/translations';
import { getDefaultLocationForLanguage, resolveValidDistrict } from '../lib/regionalLocation';
import { LandingPage } from '../components/LandingPage';
import { 
  Menu, 
  Moon, 
  Sun, 
  PhoneCall,
  Home as HomeIcon,
  UserCheck,
  LogIn,
  Target,
  MessageSquare,
  TrendingUp,
  BookOpen,
  ScanLine,
} from 'lucide-react';

const TabSkeleton = () => (
  <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 animate-pulse">
    <div className="h-5 w-44 rounded-lg bg-slate-200 dark:bg-slate-800" />
    <div className="h-3.5 w-72 rounded bg-slate-100 dark:bg-slate-800/70" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
      <div className="h-28 rounded-xl bg-slate-100 dark:bg-slate-800/60" />
      <div className="h-28 rounded-xl bg-slate-100 dark:bg-slate-800/60" />
    </div>
  </div>
);

const AuthPageLayout = dynamic(() => import('../components/AuthPageLayout').then((m) => m.AuthPageLayout), { ssr: false, loading: TabSkeleton });
const Sidebar = dynamic(() => import('../components/Sidebar').then((m) => m.Sidebar), { ssr: false });
const ProfileForm = dynamic(() => import('../components/ProfileForm').then((m) => m.ProfileForm), { ssr: false, loading: TabSkeleton });
const ResultsView = dynamic(() => import('../components/ResultsView').then((m) => m.ResultsView), { ssr: false, loading: TabSkeleton });
const ChatView = dynamic(() => import('../components/ChatView').then((m) => m.ChatView), { ssr: false, loading: TabSkeleton });
const MandiView = dynamic(() => import('../components/MandiView').then((m) => m.MandiView), { ssr: false, loading: TabSkeleton });
const LocatorView = dynamic(() => import('../components/LocatorView').then((m) => m.LocatorView), { ssr: false, loading: TabSkeleton });
const SchemeExplorer = dynamic(() => import('../components/SchemeExplorer').then((m) => m.SchemeExplorer), { ssr: false, loading: TabSkeleton });
const AuthModal = dynamic(() => import('../components/AuthModal').then((m) => m.AuthModal), { ssr: false });
const DocumentsRegulationsView = dynamic(() => import('../components/DocumentsRegulationsView').then((m) => m.DocumentsRegulationsView), { ssr: false, loading: TabSkeleton });
const CropDoctorView = dynamic(() => import('../components/CropDoctorView').then((m) => m.CropDoctorView), { ssr: false, loading: TabSkeleton });

export type PageType = 'landing' | 'login' | 'signup' | 'dashboard' | 'auth';

export default function Home() {
  const [currentLang, setCurrentLang] = useState<string>('English');
  const [activeTab, setActiveTab] = useState<string>('eligibility');
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [selectedState, setSelectedState] = useState<string>('Gujarat');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Rajkot');
  const [userProfile, setUserProfile] = useState<UserProfile | undefined>(undefined);
  const [eligibilityResults, setEligibilityResults] = useState<EligibilityResponse | null>(null);
  
  // Multi-page navigation state: Starting page is 'landing'
  const [currentPage, setCurrentPage] = useState<PageType>('landing');
  const [currentUser, setCurrentUser] = useState<UserInfo | null>(null);

  // Authentication & Guest Gate Modals
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalPrompt, setAuthModalPrompt] = useState<string | undefined>(undefined);

  // Layout states
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  // Initialize theme & session on mount
  useEffect(() => {
    // Restore saved UI language & synced State/District on mount
    const savedLang = localStorage.getItem('setu_lang');
    const savedState = localStorage.getItem('setu_state');
    const savedDistrict = localStorage.getItem('setu_district');
    if (savedLang && savedLang !== 'English') {
      ensureLanguageLoaded(savedLang).then(() => setCurrentLang(savedLang));
    } else if (savedLang) {
      setCurrentLang(savedLang);
    }

    if (savedState) {
      setSelectedState(savedState);
      setSelectedDistrict(resolveValidDistrict(savedState, savedDistrict || undefined));
    } else if (savedLang && savedLang !== 'English') {
      const defLoc = getDefaultLocationForLanguage(savedLang);
      setSelectedState(defLoc.state);
      setSelectedDistrict(resolveValidDistrict(defLoc.state, defLoc.district));
    }

    // Theme check
    const savedTheme = localStorage.getItem('setu_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    setIsDarkMode(shouldBeDark);
    if (shouldBeDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Track genuine browser session visit after initial paint/idle to protect FCP/LCP
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idleId = win.requestIdleCallback
      ? win.requestIdleCallback(() => trackAppVisit('/'), { timeout: 2000 })
      : undefined;
    if (!idleId) {
      idleTimer = setTimeout(() => trackAppVisit('/'), 1500);
    }

    // Session check: if farmer was previously signed in, load user and validate token with server
    const { token, user } = getStoredAuth();
    if (user) {
      setCurrentUser(user);
      if (!savedState && user.state) {
        const nextDist = resolveValidDistrict(user.state, user.district || undefined);
        setSelectedState(user.state);
        setSelectedDistrict(nextDist);
      }
      if (token && token.split('.').length === 3) {
        getCurrentUser(token).then((verifiedUser) => {
          if (verifiedUser) {
            setCurrentUser(verifiedUser);
            if (!localStorage.getItem('setu_state') && verifiedUser.state) {
              const dist = resolveValidDistrict(verifiedUser.state, verifiedUser.district || undefined);
              setSelectedState(verifiedUser.state);
              setSelectedDistrict(dist);
            }
          }
        });
      }
    }

    return () => {
      if (idleId && win.cancelIdleCallback) win.cancelIdleCallback(idleId);
      if (idleTimer) clearTimeout(idleTimer);
    };
  }, []);

  // Auto-logout after 30 minutes of inactivity when signed in
  useEffect(() => {
    if (!currentUser) return;
    const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
    let timer: ReturnType<typeof setTimeout>;

    const resetIdleTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        logoutSession();
        localStorage.removeItem('setu_guest_mode');
        setCurrentUser(null);
        setCurrentPage('landing');
      }, IDLE_TIMEOUT_MS);
    };

    const events = ['mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((evt) => window.addEventListener(evt, resetIdleTimer, { passive: true }));
    resetIdleTimer();

    return () => {
      clearTimeout(timer);
      events.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
    };
  }, [currentUser]);

  const handleLocationChange = (nextState: string, nextDistrict?: string) => {
    const resolvedDist = resolveValidDistrict(nextState, nextDistrict);
    setSelectedState(nextState);
    setSelectedDistrict(resolvedDist);
    try {
      localStorage.setItem('setu_state', nextState);
      localStorage.setItem('setu_district', resolvedDist);
    } catch {
      // ignore storage errors
    }
  };

  const handleLanguageChange = async (lang: string) => {
    try {
      await ensureLanguageLoaded(lang);
    } finally {
      setCurrentLang(lang);
      try {
        localStorage.setItem('setu_lang', lang);
      } catch {
        // ignore storage errors
      }
      if (lang !== 'English') {
        const mapped = getDefaultLocationForLanguage(lang);
        handleLocationChange(mapped.state, mapped.district);
      }
    }
  };

  const handleNavigate = (page: PageType, tab?: string) => {
    setCurrentPage(page);
    if (tab) {
      setActiveTab(tab);
    }
  };

  // Sync theme changes to HTML document element
  const handleToggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('setu_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('setu_theme', 'light');
      }
      return next;
    });
  };

  // Check backend health when entering dashboard and periodically while visible
  useEffect(() => {
    if (currentPage !== 'dashboard') return;

    const pingHealth = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      checkBackendHealth().then((res) => {
        setIsOnline(res.online);
      });
    };

    pingHealth();
    const interval = setInterval(pingHealth, 60000);
    document.addEventListener('visibilitychange', pingHealth);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', pingHealth);
    };
  }, [currentPage]);

  const handleLoginSuccess = (user: UserInfo) => {
    setCurrentUser(user);
    localStorage.removeItem('setu_guest_mode');
    if (user.state) {
      handleLocationChange(user.state, user.district || undefined);
    }
    setCurrentPage('dashboard');
  };

  const handleContinueAsGuest = () => {
    localStorage.setItem('setu_guest_mode', 'active');
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    logoutSession();
    localStorage.removeItem('setu_guest_mode');
    localStorage.removeItem('setu_guest_pass_used');
    setCurrentUser(null);
    setCurrentPage('landing');
  };

  const handleEvaluate = async (profile: UserProfile, bypassAuthCheck: boolean = false) => {
    setUserProfile(profile);

    // If user is exploring in Guest Mode, require signup to generate official eligibility report
    if (!currentUser && !bypassAuthCheck) {
      setAuthModalPrompt(getText('auth_modal_prompt_eval', currentLang));
      setIsAuthModalOpen(true);
      return;
    }

    setIsEvaluating(true);
    try {
      const res = await checkEligibility(profile);
      setEligibilityResults(res);
      trackEligibilityEvaluation({
        phone_number: currentUser?.phone_number,
        state: profile.state,
        district: profile.district,
        land_size: profile.land_size,
        eligible_count: res.eligible_count,
      });
    } catch (err) {
      console.error("Evaluation error:", err);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleResetProfile = () => {
    setEligibilityResults(null);
  };

  // ==========================================
  // PAGE 1: CREATIVE STARTING MAIN HOMEPAGE
  // ==========================================
  if (currentPage === 'landing') {
    return (
      <LandingPage
        currentLang={currentLang}
        onLanguageChange={handleLanguageChange}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        currentUser={currentUser}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />
    );
  }

  // ==========================================
  // PAGE 2 & 3: DEDICATED FARMER LOGIN / SIGNUP
  // ==========================================
  if (currentPage === 'login' || currentPage === 'signup' || currentPage === 'auth') {
    return (
      <AuthPageLayout
        mode={currentPage === 'signup' ? 'signup' : 'login'}
        currentLang={currentLang}
        onLanguageChange={handleLanguageChange}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        onLoginSuccess={handleLoginSuccess}
        onNavigate={handleNavigate}
        onContinueAsGuest={handleContinueAsGuest}
      />
    );
  }

  // ==========================================
  // PAGE 4: CLASSIC DASHBOARD WITH SIDEBAR
  // ==========================================
  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Collapsible Classic Sidebar */}
      <Sidebar
        currentLang={currentLang}
        onLanguageChange={handleLanguageChange}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        currentUser={currentUser}
        onLogout={handleLogout}
        onSignIn={() => setCurrentPage('login')}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onGoHome={() => setCurrentPage('landing')}
        selectedState={selectedState}
      />

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Navbar Header (Mobile & Desktop Status Bar) */}
        <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2.5 sm:space-x-3">
            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Home / Starting Page Return Button */}
            <button
              onClick={() => setCurrentPage('landing')}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition shrink-0"
              title="Return to Overview Page"
            >
              <HomeIcon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>{getText('nav_overview', currentLang)}</span>
            </button>

            {/* Current View Indicator Breadcrumb */}
            <div className="hidden sm:flex items-center space-x-2">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800">
                {activeTab === 'eligibility' && getText('tab_eligibility', currentLang)}
                {activeTab === 'chat' && getText('tab_chat', currentLang)}
                {activeTab === 'mandi' && getText('tab_mandi', currentLang)}
                {activeTab === 'locator' && getText('tab_locator', currentLang)}
                {activeTab === 'schemes' && getText('tab_schemes', currentLang)}
                {activeTab === 'crop_doctor' && getText('tab_crop_doctor', currentLang)}
                {activeTab === 'documents' && getText('tab_documents', currentLang)}
              </span>
            </div>
          </div>

          {/* Right Header Status Controls */}
          <div className="flex items-center space-x-2.5 sm:space-x-3">
            {/* User status or login button */}
            {currentUser ? (
              <span className="hidden lg:inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold">
                <UserCheck className="w-3.5 h-3.5" />
                <span>{currentUser.full_name || 'Verified Farmer'}</span>
              </span>
            ) : (
              <button
                onClick={() => setCurrentPage('login')}
                className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold transition flex items-center space-x-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{getText('sign_in', currentLang)}</span>
              </button>
            )}

            {/* Backend Connectivity Status */}
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              <span className="text-slate-600 dark:text-slate-300 hidden sm:inline">
                {isOnline ? getText('status_online', currentLang) : getText('status_offline', currentLang)}
              </span>
            </div>

            {/* Quick Dark Mode Toggle */}
            <button
              onClick={handleToggleDarkMode}
              title={isDarkMode ? 'Switch to Light' : 'Switch to Dark'}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {/* Helpline quick link */}
            <a
              href="tel:1551"
              className="hidden md:flex items-center space-x-1.5 text-xs font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800"
              title="Kisan Call Center: 1551 (Toll Free)"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{getText('helpline_label', currentLang)}</span>
            </a>
          </div>
        </header>

        {/* Guest Preview Mode Notice Bar */}
        {!currentUser && (
          <div className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2 text-slate-700 dark:text-slate-300 min-w-0">
              <span className="font-semibold px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 text-[11px] border border-slate-200 dark:border-slate-700 shrink-0">
                {getText('guest_mode', currentLang)}
              </span>
              <span className="truncate">
                {getText('guest_notice', currentLang)}
              </span>
            </div>
            <button
              onClick={() => {
                setAuthModalPrompt(getText('auth_modal_prompt_kit', currentLang));
                setIsAuthModalOpen(true);
              }}
              className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg text-xs transition cursor-pointer shrink-0"
            >
              {getText('create_account', currentLang)}
            </button>
          </div>
        )}

        {/* Dashboard Main Content Body */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8">
          {/* Tab 1: Scheme Eligibility & Discovery */}
          {activeTab === 'eligibility' && (
            <div className="space-y-6">
              {!eligibilityResults ? (
                <ProfileForm
                  currentLang={currentLang}
                  onEvaluate={handleEvaluate}
                  isLoading={isEvaluating}
                  currentUser={currentUser}
                  selectedState={selectedState}
                  selectedDistrict={selectedDistrict}
                  onLocationChange={handleLocationChange}
                />
              ) : (
                <ResultsView
                  results={eligibilityResults}
                  currentLang={currentLang}
                  userProfile={userProfile}
                  selectedState={selectedState}
                  onReset={handleResetProfile}
                />
              )}
            </div>
          )}

          {/* Tab 2: AI Kisan Mitr Chat */}
          {activeTab === 'chat' && (
            <div className="h-[calc(100vh-140px)]">
              <ChatView
                currentLang={currentLang}
                userProfile={userProfile}
                selectedState={selectedState}
                selectedDistrict={selectedDistrict}
              />
            </div>
          )}

          {/* Tab 3: Mandi Bhav & Weather */}
          {activeTab === 'mandi' && (
            <div className="space-y-6">
              <MandiView
                currentLang={currentLang}
                selectedState={selectedState}
                selectedDistrict={selectedDistrict}
                onLocationChange={handleLocationChange}
              />
            </div>
          )}

          {/* Tab 4: CSC Center Locator */}
          {activeTab === 'locator' && (
            <div className="space-y-6">
              <LocatorView
                currentLang={currentLang}
                selectedState={selectedState}
                selectedDistrict={selectedDistrict}
                onLocationChange={handleLocationChange}
              />
            </div>
          )}

          {/* Tab 5: All 929 Schemes Directory */}
          {activeTab === 'schemes' && (
            <div className="space-y-6">
              <SchemeExplorer currentLang={currentLang} activeState={selectedState} />
            </div>
          )}

          {/* Tab 5.5: Crop & Soil AI Doctor */}
          {activeTab === 'crop_doctor' && (
            <div className="space-y-6">
              <CropDoctorView currentLang={currentLang} />
            </div>
          )}

          {/* Tab 6: Official Documents & Government Regulations */}
          {activeTab === 'documents' && (
            <div className="space-y-6">
              <DocumentsRegulationsView currentLang={currentLang} selectedState={selectedState} />
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Quick-Navigation Bar (90%+ mobile visitors) */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-1 py-1.5 grid grid-cols-5 gap-0.5 shadow-[0_-4px_20px_-4px_rgba(15,23,42,0.12)]"
      >
        {[
          { id: 'eligibility', icon: Target, label: getText('nav_eligibility', currentLang) },
          { id: 'chat', icon: MessageSquare, label: getText('tab_chat', currentLang) },
          { id: 'mandi', icon: TrendingUp, label: getText('tab_mandi', currentLang) },
          { id: 'schemes', icon: BookOpen, label: getText('tab_schemes', currentLang) },
          { id: 'crop_doctor', icon: ScanLine, label: getText('tab_crop_doctor', currentLang) },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl text-[10px] font-semibold transition cursor-pointer ${
                active
                  ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5 shrink-0" />
              <span className="truncate max-w-full leading-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Auth Modal for Guest Conversion */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(user) => {
          handleLoginSuccess(user);
          setIsAuthModalOpen(false);
          // If profile was already filled, evaluate immediately
          if (userProfile) {
            handleEvaluate(userProfile, true);
          }
        }}
        currentLang={currentLang}
        initialTab="register"
        promptMessage={authModalPrompt}
      />
    </div>
  );
}

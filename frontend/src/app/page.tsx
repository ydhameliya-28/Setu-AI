'use client';

import React, { useState, useEffect } from 'react';
import { UserProfile, EligibilityResponse, UserInfo } from '../lib/types';
import { checkBackendHealth, checkEligibility, getStoredAuth, logoutSession, getCurrentUser, trackAppVisit, trackEligibilityEvaluation } from '../lib/api';
import { getText } from '../lib/translations';
import { LandingPage } from '../components/LandingPage';
import { LoginPage } from '../components/LoginPage';
import { SignupPage } from '../components/SignupPage';
import { AuthPage } from '../components/AuthPage';
import { Sidebar } from '../components/Sidebar';
import { ProfileForm } from '../components/ProfileForm';
import { ResultsView } from '../components/ResultsView';
import { ChatView } from '../components/ChatView';
import { MandiView } from '../components/MandiView';
import { LocatorView } from '../components/LocatorView';
import { SchemeExplorer } from '../components/SchemeExplorer';
import { AuthModal } from '../components/AuthModal';
import { DocumentsRegulationsView } from '../components/DocumentsRegulationsView';
import { AnalyticsView } from '../components/AnalyticsView';
import { 
  Sprout, 
  Menu, 
  Moon, 
  Sun, 
  ShieldCheck, 
  ArrowLeft,
  Sparkles,
  PhoneCall,
  Activity
} from 'lucide-react';

export type PageType = 'landing' | 'login' | 'signup' | 'dashboard' | 'auth';

export default function Home() {
  const [currentLang, setCurrentLang] = useState<string>('English');
  const [activeTab, setActiveTab] = useState<string>('eligibility');
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [userProfile, setUserProfile] = useState<UserProfile | undefined>(undefined);
  const [eligibilityResults, setEligibilityResults] = useState<EligibilityResponse | null>(null);
  
  // Multi-page navigation state: Starting page is 'landing'
  const [currentPage, setCurrentPage] = useState<PageType>('landing');
  const [currentUser, setCurrentUser] = useState<UserInfo | null>(null);
  const [isMounted, setIsMounted] = useState<boolean>(false);

  // Authentication & Guest Gate Modals
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalPrompt, setAuthModalPrompt] = useState<string | undefined>(undefined);

  // Layout states
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  // Initialize theme & session on mount
  useEffect(() => {
    setIsMounted(true);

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

    // Track genuine browser session visit in DB
    trackAppVisit('/');

    // Session check: if farmer was previously signed in, load user and validate token with server
    const { token, user } = getStoredAuth();
    if (user) {
      setCurrentUser(user);
      if (token && token.split('.').length === 3) {
        getCurrentUser(token).then((verifiedUser) => {
          if (verifiedUser) {
            setCurrentUser(verifiedUser);
          }
        });
      }
    }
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

  // Check backend health periodically
  useEffect(() => {
    checkBackendHealth().then((res) => {
      setIsOnline(res.online);
    });

    const interval = setInterval(() => {
      checkBackendHealth().then((res) => {
        setIsOnline(res.online);
      });
    }, 20000);

    return () => clearInterval(interval);
  }, []);

  const handleLoginSuccess = (user: UserInfo) => {
    setCurrentUser(user);
    localStorage.removeItem('setu_guest_mode');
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
      setAuthModalPrompt("Farmer Registration Required: Please create your free account or sign in to calculate your personalized eligibility report and download application kits.");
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

  // Prevent flash before hydration
  if (!isMounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500 flex items-center justify-center animate-spin">
            <Sprout className="w-6 h-6 text-emerald-400" />
          </div>
          <p className="text-sm font-medium text-slate-300">Loading Setu AI Portal...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // PAGE 1: CREATIVE STARTING MAIN HOMEPAGE
  // ==========================================
  if (currentPage === 'landing') {
    return (
      <LandingPage
        currentLang={currentLang}
        onLanguageChange={setCurrentLang}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        currentUser={currentUser}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />
    );
  }

  // ==========================================
  // PAGE 2: DEDICATED FARMER LOGIN PAGE
  // ==========================================
  if (currentPage === 'login') {
    return (
      <LoginPage
        currentLang={currentLang}
        onLanguageChange={setCurrentLang}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        onLoginSuccess={handleLoginSuccess}
        onNavigate={handleNavigate}
        onContinueAsGuest={handleContinueAsGuest}
      />
    );
  }

  // ==========================================
  // PAGE 3: DEDICATED FARMER SIGNUP / REGISTER
  // ==========================================
  if (currentPage === 'signup') {
    return (
      <SignupPage
        currentLang={currentLang}
        onLanguageChange={setCurrentLang}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        onLoginSuccess={handleLoginSuccess}
        onNavigate={handleNavigate}
        onContinueAsGuest={handleContinueAsGuest}
      />
    );
  }

  // Fallback for legacy 'auth' route
  if (currentPage === 'auth') {
    return (
      <LoginPage
        currentLang={currentLang}
        onLanguageChange={setCurrentLang}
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
        onLanguageChange={setCurrentLang}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        currentUser={currentUser}
        onLogout={handleLogout}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onGoHome={() => setCurrentPage('landing')}
      />

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Navbar Header (Mobile & Desktop Status Bar) */}
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-2.5 sm:space-x-3">
            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Home / Starting Page Return Button */}
            <button
              onClick={() => setCurrentPage('landing')}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-bold text-slate-700 dark:text-slate-300 transition shrink-0"
              title="Return to Starting Main Page"
            >
              <span>🏠 Home (મુખ્ય પેજ)</span>
            </button>

            {/* Current View Indicator Breadcrumb */}
            <div className="hidden sm:flex items-center space-x-2">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                {activeTab === 'eligibility' && '🎯 Scheme Eligibility'}
                {activeTab === 'chat' && '💬 Kisan AI Assistant'}
                {activeTab === 'mandi' && '📊 Mandi Bhav & Weather'}
                {activeTab === 'locator' && '📍 CSC Kendra Locator'}
                {activeTab === 'schemes' && '📚 929 Direct Scheme Directory'}
                {activeTab === 'documents' && '📜 Documents & Government Regulations'}
                {activeTab === 'analytics' && '📈 Users & Progress'}
              </span>
            </div>
          </div>

          {/* Right Header Status Controls */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* User status or login button */}
            {currentUser ? (
              <span className="hidden lg:inline-flex items-center space-x-1 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold">
                <span>🌾</span>
                <span>{currentUser.full_name || 'Verified Farmer'}</span>
              </span>
            ) : (
              <button
                onClick={() => setCurrentPage('login')}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1"
              >
                <span>Sign In 🔑</span>
              </button>
            )}

            {/* Backend Connectivity Status */}
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
              <span className="text-slate-600 dark:text-slate-300 hidden sm:inline">
                {isOnline ? 'Online (FastAPI :8000)' : 'Backend Offline'}
              </span>
            </div>

            {/* Quick Dark Mode Toggle */}
            <button
              onClick={handleToggleDarkMode}
              title={isDarkMode ? 'Switch to Light' : 'Switch to Dark'}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>

            {/* Helpline quick link */}
            <a
              href="tel:1551"
              className="hidden md:flex items-center space-x-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800"
              title="Kisan Call Center: 1551 (Toll Free)"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Kisan Helpline: 1551</span>
            </a>
          </div>
        </header>

        {/* 1-Time Guest Preview Mode Notice Bar */}
        {!currentUser && (
          <div className="bg-amber-500/10 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-800/40 px-4 sm:px-6 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 transition-colors">
            <div className="flex items-center space-x-2 text-amber-900 dark:text-amber-300 min-w-0">
              <span className="font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-[10px] uppercase tracking-wider border border-amber-300 dark:border-amber-700 shrink-0">
                1st-Time Guest Preview
              </span>
              <span className="truncate">
                You are exploring as a guest. <strong>Sign up is required</strong> to calculate personalized eligibility and save application kits.
              </span>
            </div>
            <button
              onClick={() => {
                setAuthModalPrompt("Create your free farmer account to evaluate eligibility, save your profile, and download printable kits.");
                setIsAuthModalOpen(true);
              }}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs text-xs transition cursor-pointer shrink-0"
            >
              Sign Up Free 🌾
            </button>
          </div>
        )}

        {/* Dashboard Main Content Body */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Tab 1: Scheme Eligibility & Discovery */}
          {activeTab === 'eligibility' && (
            <div className="space-y-6">
              {!eligibilityResults ? (
                <ProfileForm
                  currentLang={currentLang}
                  onEvaluate={handleEvaluate}
                  isLoading={isEvaluating}
                  currentUser={currentUser}
                />
              ) : (
                <ResultsView
                  results={eligibilityResults}
                  currentLang={currentLang}
                  userProfile={userProfile}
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
              />
            </div>
          )}

          {/* Tab 3: Mandi Bhav & Weather */}
          {activeTab === 'mandi' && (
            <div className="space-y-6">
              <MandiView currentLang={currentLang} />
            </div>
          )}

          {/* Tab 4: CSC Center Locator */}
          {activeTab === 'locator' && (
            <div className="space-y-6">
              <LocatorView currentLang={currentLang} />
            </div>
          )}

          {/* Tab 5: All 929 Schemes Directory */}
          {activeTab === 'schemes' && (
            <div className="space-y-6">
              <SchemeExplorer currentLang={currentLang} />
            </div>
          )}

          {/* Tab 6: Official Documents & Government Regulations */}
          {activeTab === 'documents' && (
            <div className="space-y-6">
              <DocumentsRegulationsView currentLang={currentLang} />
            </div>
          )}

          {/* Tab 7: App Users, Live Viewers & Platform Progress */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <AnalyticsView currentLang={currentLang} />
            </div>
          )}
        </main>
      </div>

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

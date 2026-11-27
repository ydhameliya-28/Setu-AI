'use client';

import React from 'react';
import { 
  Sprout, 
  Sparkles,
  CheckCircle2, 
  MessageSquare, 
  TrendingUp, 
  MapPin, 
  BookOpen, 
  Globe, 
  Moon, 
  Sun, 
  LogOut, 
  ChevronLeft, 
  ChevronRight, 
  User, 
  ShieldCheck,
  X,
  FileCheck,
  ExternalLink,
  BarChart3
} from 'lucide-react';
import { UserInfo, SUPPORTED_LANGUAGES } from '../lib/types';
import { getText } from '../lib/translations';

interface SidebarProps {
  currentLang: string;
  onLanguageChange: (lang: string) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  currentUser: UserInfo | null;
  onLogout: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onGoHome?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentLang,
  onLanguageChange,
  activeTab,
  onTabChange,
  isDarkMode,
  onToggleDarkMode,
  currentUser,
  onLogout,
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onGoHome,
}) => {
  // Simple, human-friendly names that any user can easily understand
  const getNavLabel = (id: string, lang: string): string => {
    const labels: Record<string, Record<string, string>> = {
      eligibility: {
        English: 'Check Eligibility',
        Gujarati: 'યોજના પાત્રતા તપાસો',
        Hindi: 'योजना पात्रता जांचें',
        Marathi: 'पात्रता तपासा',
        Punjabi: 'ਯੋਗਤਾ ਦੀ ਜਾਂચ ਕਰੋ',
        Bengali: 'যোগ্যতা যাচাই করুন',
        Telugu: 'అర్హతను తనిఖీ చేయండి',
        Tamil: 'தகுதியை சரிபார்க்கவும்',
        Kannada: 'ಅರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ',
        Malayalam: 'അർഹത പരിശോധിക്കുക',
        Odia: 'ଯୋଗ୍ୟତା ଯାଞ୍ଚ କରନ୍ତୁ',
      },
      chat: {
        English: 'Ask AI Assistant',
        Gujarati: 'AI કિસાન મિત્ર (ચેટ)',
        Hindi: 'AI किसान मित्र (बातचीत)',
        Marathi: 'AI शेतकरी मित्र',
        Punjabi: 'AI ਕਿਸਾਨ ਮਿੱਤਰ',
        Bengali: 'AI কৃষক বন্ধু',
        Telugu: 'AI రైతు మిత్ర',
        Tamil: 'AI உழவர் நண்பன்',
        Kannada: 'AI ರೈತ ಮಿತ್ರ',
        Malayalam: 'AI കർഷക മിത്രം',
        Odia: 'AI କୃଷକ ମିତ୍ର',
      },
      mandi: {
        English: 'Mandi Rates & Weather',
        Gujarati: 'મંડી ભાવ અને હવામાન',
        Hindi: 'मंडी भाव और मौसम',
        Marathi: 'बाजार भाव आणि हवामान',
        Punjabi: 'ਮੰਡੀ ਭਾਅ ਅਤੇ ਮੌਸਮ',
        Bengali: 'মণ্ডির দর ও আবহাওয়া',
        Telugu: 'మార్కెట్ ధరలు & వాతావరణం',
        Tamil: 'மண்டி விலை & வானிலை',
        Kannada: 'ಮಾರುಕಟ್ಟೆ ದರಗಳು & ಹವಾಮಾನ',
        Malayalam: 'വിപണി നിരക്കുകൾ & കാലാവസ്ഥ',
        Odia: 'ମଣ୍ଡି ଦର ଏବଂ ପାଣିପାଗ',
      },
      locator: {
        English: 'Find Nearest Center',
        Gujarati: 'નજીકનું સેવા કેન્દ્ર શોધો',
        Hindi: 'नजदीकी सेवा केंद्र खोजें',
        Marathi: 'जवळचे सेवा केंद्र शोधा',
        Punjabi: 'ਨੇੜਲਾ ਸੇਵਾ ਕੇਂਦਰ ਲੱਭੋ',
        Bengali: 'নিকটবর্তী সেবা কেন্দ্র খুঁজুন',
        Telugu: 'సమీప సేవా కేంద్రాన్ని కనుగొనండి',
        Tamil: 'அருகிலுள்ள மையத்தைக் கண்டறியவும்',
        Kannada: 'ಹತ್ತಿರದ ಸೇವಾ ಕೇಂದ್ರವನ್ನು ಹುಡುಕಿ',
        Malayalam: 'അടുത്തുള്ള സേവന കേന്ദ്രം കണ്ടെത്തുക',
        Odia: 'ନିକଟସ୍ଥ ସେବା କେନ୍ଦ୍ର ଖୋଜନ୍ତୁ',
      },
      schemes: {
        English: 'All Schemes Directory',
        Gujarati: 'બધી 929 સરકારી યોજનાઓ',
        Hindi: 'सभी 929 सरकारी योजनाएं',
        Marathi: 'सर्व 929 सरकारी योजना',
        Punjabi: 'ਸਾਰੀਆਂ 929 ਸਰਕਾਰੀ ਸਕੀਮਾਂ',
        Bengali: 'সমস্ত ৯২৯টি সরকারি প্রকল্প',
        Telugu: 'అన్ని 929 ప్రభుత్వ పథకాలు',
        Tamil: 'அனைத்து 929 அரசு திட்டங்கள்',
        Kannada: 'ಎಲ್ಲಾ 929 ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
        Malayalam: 'ಎല്ലാ 929 സർക്കാർ പദ്ധതികളും',
        Odia: 'ସମସ୍ତ ୯୨୯ ସରକାରୀ ଯୋଜନା',
      },
      documents: {
        English: 'Documents & Rules',
        Gujarati: 'દસ્તાવેજ અને સરકારી નિયમો',
        Hindi: 'दस्तावेज़ एवं सरकारी नियम',
        Marathi: 'कागदपत्रे आणि नियम',
        Punjabi: 'ਦਸਤਾਵੇਜ਼ ਅਤੇ ਨਿਯਮ',
        Bengali: 'নথিপত্র ও নিয়মাবলী',
        Telugu: 'పత్రాలు & ప్రభుత్వ నియమాలు',
        Tamil: 'ஆவணங்கள் & அரசு விதிகள்',
        Kannada: 'ದಾಖಲೆಗಳು & ಸರ್ಕಾರಿ ನಿಯಮಗಳು',
        Malayalam: 'രേഖകളും സർക്കാർ നിയമങ്ങളും',
        Odia: 'ଦଲିଲ ଏବଂ ସରକାରୀ ନିୟମ',
      },
      analytics: {
        English: 'Users & Progress',
        Gujarati: 'વપરાશકર્તાઓ અને પ્રગતિ',
        Hindi: 'उपयोगकर्ता एवं प्रगति',
        Marathi: 'वापरकर्ते आणि प्रगती',
        Punjabi: 'ਵਰਤੋਂਕਾਰ ਅਤੇ ਤਰੱਕੀ',
        Bengali: 'ব্যবহারকারী ও অগ্রগতি',
        Telugu: 'వినియోగదారులు & పురోగతి',
        Tamil: 'பயனர்கள் & முன்னேற்றம்',
        Kannada: 'ಬಳಕೆದಾರರು & ಪ್ರಗತಿ',
        Malayalam: 'ഉപയോക്താക്കളും പുരോഗതിയും',
        Odia: 'ବ୍ୟବହାରକାରୀ ଏବଂ ପ୍ରଗତି',
      },
    };

    return labels[id]?.[lang] || labels[id]?.['English'] || id;
  };

  const navItems = [
    {
      id: 'eligibility',
      label: getNavLabel('eligibility', currentLang),
      icon: CheckCircle2,
      badge: 'Step 1',
    },
    {
      id: 'chat',
      label: getNavLabel('chat', currentLang),
      icon: MessageSquare,
      badge: 'AI',
    },
    {
      id: 'mandi',
      label: getNavLabel('mandi', currentLang),
      icon: TrendingUp,
      badge: 'Live',
    },
    {
      id: 'locator',
      label: getNavLabel('locator', currentLang),
      icon: MapPin,
    },
    {
      id: 'schemes',
      label: getNavLabel('schemes', currentLang),
      icon: BookOpen,
      badge: '929',
    },
    {
      id: 'documents',
      label: getNavLabel('documents', currentLang),
      icon: FileCheck,
      badge: 'Rules',
    },
    {
      id: 'analytics',
      label: getNavLabel('analytics', currentLang),
      icon: BarChart3,
      badge: 'Live',
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen z-50 flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 shadow-xl lg:shadow-none ${
          isCollapsed ? 'lg:w-20' : 'lg:w-72'
        } ${
          mobileOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Header / Branding */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
          <div 
            onClick={onGoHome}
            className="flex items-center space-x-3 overflow-hidden cursor-pointer hover:opacity-90 transition"
            title="Go to Starting Main Page"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-green-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 shrink-0">
              <Sprout className="w-6 h-6 animate-pulse" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <div className="flex items-center space-x-1.5">
                  <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
                    Setu AI
                  </span>
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {getText(currentLang, 'portal_title')}
                </span>
              </div>
            )}
          </div>

          {/* Mobile close button */}
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
          {/* Main Home Page Return Link */}
          {onGoHome && (
            <button
              onClick={() => {
                onGoHome();
                onCloseMobile();
              }}
              title={isCollapsed ? "Main Home Page (મુખ્ય પેજ)" : undefined}
              className={`w-full mb-2 flex items-center rounded-xl px-3 py-2 text-xs font-bold transition-all bg-emerald-50 hover:bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:hover:bg-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700/60 ${
                isCollapsed ? 'justify-center' : 'justify-between'
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <span className="text-base shrink-0">🏠</span>
                {!isCollapsed && (
                  <span className="truncate">Main Home (મુખ્ય પેજ)</span>
                )}
              </div>
            </button>
          )}

          <div className={`px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 ${isCollapsed ? 'hidden' : 'block'}`}>
            Services & Features
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  onCloseMobile();
                }}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25 dark:bg-emerald-600'
                    : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70'
                } ${isCollapsed ? 'justify-center' : 'justify-between'}`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                  {!isCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </div>

                {!isCollapsed && item.badge && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Dedicated Gujarat i-Khedut Portal Shortcut */}
          <div className="pt-2">
            <a
              href="https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx"
              target="_blank"
              rel="noopener noreferrer"
              title={isCollapsed ? "i-Khedut Portal (ગુજરાત)" : undefined}
              className={`w-full flex items-center rounded-xl px-3 py-2 text-xs font-bold transition-all bg-emerald-50 hover:bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/80 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700/60 ${
                isCollapsed ? 'justify-center' : 'justify-between'
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <span className="text-base shrink-0">🚜</span>
                {!isCollapsed && (
                  <span className="truncate">i-Khedut Portal (ગુજરાત)</span>
                )}
              </div>
              {!isCollapsed && (
                <ExternalLink className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
            </a>
          </div>
        </div>

        {/* Bottom Utility Controls */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-2 bg-slate-50/50 dark:bg-slate-900/50">
          {/* Dark Mode Toggle */}
          <button
            onClick={onToggleDarkMode}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`w-full flex items-center rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors ${
              isCollapsed ? 'justify-center' : 'justify-between'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-amber-400 shrink-0" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-500 shrink-0" />
              )}
              {!isCollapsed && (
                <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
              )}
            </div>
            {!isCollapsed && (
              <span className="text-[10px] uppercase font-bold text-slate-400">
                {isDarkMode ? 'ON' : 'OFF'}
              </span>
            )}
          </button>

          {/* Language Selector */}
          {!isCollapsed ? (
            <div className="flex items-center space-x-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5">
              <Globe className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={currentLang}
                onChange={(e) => onLanguageChange(e.target.value)}
                className="w-full bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option 
                    key={lang.value} 
                    value={lang.value}
                    className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    {lang.nativeLabel} ({lang.label})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <button
              onClick={() => {
                const currentIndex = SUPPORTED_LANGUAGES.findIndex(l => l.value === currentLang);
                const nextLang = SUPPORTED_LANGUAGES[(currentIndex + 1) % SUPPORTED_LANGUAGES.length];
                onLanguageChange(nextLang.value);
              }}
              title={`Language: ${currentLang}`}
              className="w-full flex items-center justify-center p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </button>
          )}

          {/* Farmer Profile Pill & Logout */}
          {currentUser ? (
            <div className={`p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 ${
              isCollapsed ? 'text-center' : ''
            }`}>
              {!isCollapsed ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                      {currentUser.full_name ? currentUser.full_name.charAt(0).toUpperCase() : 'K'}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {currentUser.full_name || 'Farmer'}
                      </div>
                      <div className="text-[10px] text-emerald-700 dark:text-emerald-400 truncate">
                        {currentUser.phone_number}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={onLogout}
                    title="Sign Out"
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={onLogout}
                  title="Sign Out"
                  className="w-full flex items-center justify-center py-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className={`p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-400 ${
              isCollapsed ? 'text-center' : ''
            }`}>
              {!isCollapsed ? (
                <div className="flex items-center justify-between">
                  <span className="truncate">Guest Farmer</span>
                  <button 
                    onClick={onLogout}
                    className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline text-xs"
                  >
                    Sign In
                  </button>
                </div>
              ) : (
                <User className="w-4 h-4 mx-auto text-slate-400" />
              )}
            </div>
          )}

          {/* Desktop Collapse / Expand Toggle */}
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex w-full items-center justify-center py-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors text-xs"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <div className="flex items-center space-x-1.5">
                <ChevronLeft className="w-4 h-4" />
                <span>Collapse Menu</span>
              </div>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};

'use client';

import React from 'react';
import { 
  Sprout, 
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
  X,
  FileCheck,
  ExternalLink,
  Home,
  Landmark,
  ScanLine
} from 'lucide-react';
import { UserInfo, SUPPORTED_LANGUAGES } from '../lib/types';
import { getText } from '../lib/translations';
import { getStatePortalInfo } from '../lib/regionalLocation';
import { sanitizeExternalUrl } from '../lib/schemeLinks';
import { LanguageSelector } from './LanguageSelector';

interface SidebarProps {
  currentLang: string;
  onLanguageChange: (lang: string) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  currentUser: UserInfo | null;
  onLogout: () => void;
  onSignIn?: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onGoHome?: () => void;
  selectedState?: string;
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
  onSignIn,
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onGoHome,
  selectedState = 'Gujarat',
}) => {
  const activePortal = getStatePortalInfo(selectedState);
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
        English: 'All 990+ Schemes Directory',
        Gujarati: 'બધી 990+ સરકારી યોજનાઓ',
        Hindi: 'सभी 990+ सरकारी योजनाएं',
        Marathi: 'सर्व 990+ सरकारी योजना',
        Punjabi: 'ਸਾਰੀਆਂ 990+ ਸਰਕਾਰੀ ਸਕੀਮਾਂ',
        Bengali: 'সমস্ত ৯৯০+ সরকারি প্রকল্প',
        Telugu: 'అన్ని 990+ ప్రభుత్వ పథకాలు',
        Tamil: 'அனைத்து 990+ அரசு திட்டங்கள்',
        Kannada: 'ಎಲ್ಲಾ 990+ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
        Malayalam: 'എല്ലാ 990+ സർക്കാർ പദ്ധതികളും',
        Odia: 'ସମସ୍ତ ୯୯୦+ ସରକାରୀ ଯୋଜନା',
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
      crop_doctor: {
        English: 'Crop & Soil AI Doctor',
        Gujarati: 'AI પાક અને જમીન ડૉક્ટર',
        Hindi: 'AI फसल व मिट्टी डॉक्टर',
        Marathi: 'AI पीक व माती तपासणी',
        Punjabi: 'AI ਫ਼ਸਲ ਅਤੇ ਮਿੱਟੀ ਡਾਕਟਰ',
        Bengali: 'AI ফসল ও মাটি ডাক্তার',
        Telugu: 'AI పంట & నేల డాక్టర్',
        Tamil: 'AI பயிர் & மண் மருத்துவர்',
        Kannada: 'AI ಬೆಳೆ & ಮಣ್ಣು ವೈದ್ಯ',
        Malayalam: 'AI വിള & മണ്ണ് ഡോക്ടർ',
        Odia: 'AI ଫସଲ ଓ ମାଟି ଡାକ୍ତର',
      },
    };

    return labels[id]?.[lang] || labels[id]?.['English'] || id;
  };

  const navItems = [
    {
      id: 'eligibility',
      label: getNavLabel('eligibility', currentLang),
      icon: CheckCircle2,
      badge: getText('badge_step1', currentLang),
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
      badge: getText('badge_live', currentLang),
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
      badge: '990+',
    },
    {
      id: 'crop_doctor',
      label: getNavLabel('crop_doctor', currentLang),
      icon: ScanLine,
      badge: getText('badge_new', currentLang),
    },
    {
      id: 'documents',
      label: getNavLabel('documents', currentLang),
      icon: FileCheck,
      badge: getText('badge_rules', currentLang),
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
            <div className="w-9 h-9 rounded-lg bg-emerald-700 dark:bg-emerald-600 flex items-center justify-center text-white shrink-0">
              <Sprout className="w-5 h-5" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
                  Setu AI
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {getText('app_tagline', currentLang)}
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
              title={isCollapsed ? "Home" : undefined}
              className={`w-full mb-2 flex items-center rounded-lg px-3 py-2 text-xs font-semibold transition-colors bg-slate-50 hover:bg-slate-100 text-slate-700 dark:bg-slate-800/70 dark:hover:bg-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 ${
                isCollapsed ? 'justify-center' : 'justify-between'
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <Home className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                {!isCollapsed && (
                  <span className="truncate">{getText('sb_home_overview', currentLang)}</span>
                )}
              </div>
            </button>
          )}

          <div className={`px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 ${isCollapsed ? 'hidden' : 'block'}`}>
            {getText('sb_services', currentLang)}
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
                className={`w-full flex items-center rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-700 text-white shadow-xs dark:bg-emerald-600'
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

          {/* Dedicated State Agriculture Portal Shortcut */}
          <div className="pt-2">
            <a
              href={sanitizeExternalUrl(activePortal.url)}
              target="_blank"
              rel="noopener noreferrer"
              title={`${activePortal.name} (${activePortal.domain})`}
              className={`w-full flex items-center rounded-lg px-3 py-2 text-xs font-semibold transition-colors bg-emerald-50/80 hover:bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/80 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/60 ${
                isCollapsed ? 'justify-center' : 'justify-between'
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <Landmark className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                {!isCollapsed && (
                  <div className="min-w-0">
                    <span className="block truncate">
                      {selectedState === 'Gujarat' ? getText('sb_ikhedut_gujarat', currentLang) : activePortal.name}
                    </span>
                    <span className="block truncate text-[10px] font-normal text-emerald-700/80 dark:text-emerald-400/80">
                      {activePortal.domain}
                    </span>
                  </div>
                )}
              </div>
              {!isCollapsed && (
                <ExternalLink className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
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
                <span>{isDarkMode ? getText('sb_light_mode', currentLang) : getText('sb_dark_mode', currentLang)}</span>
              )}
            </div>
            {!isCollapsed && (
              <span className="text-[10px] uppercase font-bold text-slate-400">
                {isDarkMode ? getText('sb_on', currentLang) : getText('sb_off', currentLang)}
              </span>
            )}
          </button>

          {/* Language Selector */}
          {!isCollapsed ? (
            <LanguageSelector
              currentLang={currentLang}
              onLanguageChange={onLanguageChange}
              variant="sidebar"
              showBothLabels={true}
            />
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
                  <span className="truncate">{getText('sb_guest_farmer', currentLang)}</span>
                  <button 
                    onClick={onSignIn || onLogout}
                    className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline text-xs"
                  >
                    {getText('sign_in', currentLang)}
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
                <span>{getText('sb_collapse', currentLang)}</span>
              </div>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};

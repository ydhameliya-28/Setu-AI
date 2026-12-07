'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';
import { UserInfo } from '../lib/types';
import { buildWhatsAppShareUrl } from '../lib/schemeLinks';
import { LanguageSelector } from './LanguageSelector';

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
  { tab: 'chat', icon: MessageSquare, en: 'Try AI Assistant', gu: 'AI સહાયક વાપરો' },
  { tab: 'schemes', icon: BookOpen, en: 'Browse 929+ Schemes', gu: '૯૨૯+ યોજનાઓ જુઓ' },
  { tab: 'mandi', icon: BarChart3, en: 'Live Mandi Rates', gu: 'લાઈવ બજાર ભાવ' },
];

const NAV_SECTIONS = [
  { href: '#about-platform', en: 'Overview', mobileEn: 'Overview', gu: 'પરિચય' },
  { href: '#how-to-use', en: 'How it works', mobileEn: 'How it works', gu: 'ઉપયોગ પદ્ધતિ' },
  { href: '#core-features', en: 'Modules', mobileEn: 'Modules', gu: 'સુવિધાઓ' },
  { href: '#faq-section', en: 'FAQ', mobileEn: 'FAQ', gu: 'પ્રશ્નોત્તરી' },
];

const TRUST_METRICS = [
  { value: '929+', en: 'Central & State Schemes', gu: 'ચકાસાયેલ સરકારી યોજનાઓ' },
  { value: '11', en: 'Indian Languages Supported', gu: 'સ્થાનિક ભારતીય ભાષાઓ' },
  { value: '₹0', en: 'Zero Agent or Portal Fees', gu: 'કોઈ વચેટીયા કે દલાલી નહીં' },
  { value: '100%', en: 'Official Gazette Grounded', gu: 'સત્તાવાર ગેઝેટ નિયમો' },
];

const PLATFORM_PILLARS = [
  {
    icon: Landmark,
    titleEn: 'Official Gazette Grounded',
    titleGu: 'અધિકૃત સરકારી નિયમો',
    descEn:
      'Every eligibility rule and subsidy cap is synchronized with verified government notifications and ministry portals (PM-KISAN, SMAM, PMFBY, NFSM, MIDH, i-Khedut).',
    descGu:
      'તમામ યોજનાઓની પાત્રતા અને શરતો કેન્દ્ર સરકાર અને રાજ્ય કૃષિ વિભાગના સત્તાવાર પરિપત્રો અને જી.આર. (G.R.) મુજબ ચકાસવામાં આવે છે.',
    badge: 'Verified Scheme Rules',
  },
  {
    icon: ShieldCheck,
    titleEn: 'Zero Middleman Access',
    titleGu: 'ઝીરો વચેટીયા અને દલાલી',
    descEn:
      'No commissions or hidden charges. Farmers get direct verified portal links along with a printable pre-application document kit ready for direct submission.',
    descGu:
      'ખેડૂતોને કોઈ પણ એજન્ટને કમિશન ચૂકવવાની જરૂર નથી. સેતુ AI તમને સીધા સરકારી પોર્ટલ પર અરજી કરવાની લિંક અને જરૂરી કાગળોની કિટ આપે છે.',
    badge: 'Direct DBT to Bank Account',
  },
  {
    icon: Languages,
    titleEn: 'Multilingual & Voice-First',
    titleGu: 'માતૃભાષા અને વોઈસ સપોર્ટ',
    descEn:
      'Built for rural India with voice input and 11 native languages so farmers can search, check eligibility, and read requirements in their preferred language.',
    descGu:
      'ગુજરાતી, હિન્દી સહિત ૧૧ ભારતીય ભાષાઓમાં ઉપલબ્ધ. ખેડૂતો બોલીને પ્રશ્નો પૂછી શકે છે અને સરળ ભાષામાં માર્ગદર્શન મેળવી શકે છે.',
    badge: '11 Native Languages',
  },
];

const HOW_TO_STEPS = [
  {
    step: '01',
    icon: Clock,
    titleEn: 'Enter Farm Profile',
    titleGu: 'ખેતીની વિગતો દાખલ કરો',
    descEn:
      'Select your State, District, landholding size (Bigha, Acre, or Hectare), occupation, and category — or auto-fill directly from a 7/12 land record photo.',
    descGu:
      'ડેશબોર્ડમાં જઈ તમારું રાજ્ય, જિલ્લો, જમીનનું કદ (વીઘા અથવા હેક્ટર), પાક પ્રકાર અને સામાજિક કેટેગરી પસંદ કરો.',
    meta: 'Under 30 seconds',
  },
  {
    step: '02',
    icon: Cpu,
    titleEn: 'Deterministic Evaluation',
    titleGu: 'પાત્રતાનું AI વિશ્લેષણ',
    descEn:
      'The eligibility engine checks your profile against all 929+ scheme rulebooks and explains exactly which subsidies you qualify for and why.',
    descGu:
      'સેતુ AI ૯૨૯+ યોજનાઓના નિયમો સામે તમારી પ્રોફાઇલ સરખાવશે અને તમે કઈ યોજના માટે લાયક છો તેનો સ્પષ્ટ અહેવાલ દર્શાવશે.',
    meta: '929+ rulebooks checked',
  },
  {
    step: '03',
    icon: FileCheck2,
    titleEn: 'Prepare Document Kit',
    titleGu: 'PDF કિટ ડાઉનલોડ કરો',
    descEn:
      'Review the exact required documents (7/12, 8-A, Aadhaar, bank passbook) and generate a clean printable summary for your CSC or village VCE.',
    descGu:
      'જરૂરી દસ્તાવેજોની ચેકલિસ્ટ (૭/૧૨, ૮-અ, આધાર કાર્ડ, બેંક પાસબુક) સાથે પ્રી-ફિલ્ડ અરજી ફોર્મ PDF એક ક્લિકમાં ડાઉનલોડ કરો.',
    meta: 'Print-ready checklist',
  },
  {
    step: '04',
    icon: Compass,
    titleEn: 'Submit on Official Portal',
    titleGu: 'સત્તાવાર પોર્ટલ પર અરજી',
    descEn:
      'Open the verified government application form directly from the result card or submit through your nearest Jan Seva Kendra.',
    descGu:
      'સેતુ AI માં આપેલી સત્તાવાર પોર્ટલ લિંક પર ક્લિક કરી સીધા સરકારના પોર્ટલ પર જાતે અથવા ગ્રામ પંચાયત VCE દ્વારા અરજી પૂર્ણ કરો.',
    meta: 'Direct official portal',
  },
];

const CORE_FEATURES = [
  {
    tab: 'eligibility',
    icon: Target,
    titleEn: 'Eligibility Calculator',
    titleGu: 'પાત્રતા કેલ્ક્યુલેટર',
    descEn:
      'Rule-by-rule evaluation across landholding, state, income, occupation, and category — with 7/12 & Aadhaar OCR auto-fill.',
    descGu:
      'તમારી જમીન અને પાકના આધારે સેતુ AI તરત જ નક્કી કરે છે કે તમે કઈ સબસિડી યોજનાઓ માટે લાયક છો.',
  },
  {
    tab: 'schemes',
    icon: BookOpen,
    titleEn: '929+ Scheme Directory',
    titleGu: '૯૨૯+ યોજનાઓની ડિરેક્ટરી',
    descEn:
      'Filter Central and State schemes by region, department, or keyword with subsidy breakdowns and direct portal URLs.',
    descGu:
      'કેન્દ્ર અને તમામ રાજ્યોની ખેતી, બાગાયત, પશુપાલન અને કૃષિ ઓજારોની સબસિડીઓ શોધો અને ફિલ્ટર કરો.',
  },
  {
    tab: 'chat',
    icon: MessageSquare,
    titleEn: 'Krishi Sathi AI Assistant',
    titleGu: 'કૃષિ સાથી AI સહાયક',
    descEn:
      'Ask scheme questions via text or voice in your regional language. Grounded with hybrid FAISS retrieval and official citations.',
    descGu:
      'તમારી માતૃભાષામાં બોલીને કે લખીને યોજનાઓ, અરજી પ્રક્રિયા અને સરકારી સહાય અંગે કોઈપણ પ્રશ્ન પૂછો.',
  },
  {
    tab: 'mandi',
    icon: BarChart3,
    titleEn: 'APMC Mandi Rates & Weather',
    titleGu: 'APMC મંડી ભાવ & હવામાન',
    descEn:
      'Check district-level commodity rates, daily price movements, and PMFBY weather advisories before taking produce to market.',
    descGu:
      'તમારા જિલ્લાની મંડીઓમાં કપાસ, મગફળી, ઘઉં અને જીરાના તાજા દૈનિક બજાર ભાવ અને હવામાનની આગાહી જુઓ.',
  },
  {
    tab: 'locator',
    icon: MapPin,
    titleEn: 'KVK & CSC Center Locator',
    titleGu: 'કૃષિ કેન્દ્ર & CSC લોકેટર',
    descEn:
      'Find nearby Krishi Vigyan Kendras, Common Service Centers, and authorized equipment dealers by state, district, or PIN code.',
    descGu:
      'તમારા વિસ્તારના કૃષિ વિજ્ઞાન કેન્દ્રો (KVK), સામાન્ય સેવા કેન્દ્રો (CSC) અને ગ્રામ પંચાયત કચેરીઓ શોધો.',
  },
  {
    tab: 'documents',
    icon: FileText,
    titleEn: 'Documents & Printable Kits',
    titleGu: 'દસ્તાવેજો & પ્રિન્ટેબલ કિટ',
    descEn:
      'Clear checklists for 7/12, 8-A, NPCI Aadhaar seeding, and statutory guidelines required before filing subsidy applications.',
    descGu:
      'ગ્રામ પંચાયતના VCE ઓપરેટર અથવા બેંકમાં રજૂ કરવા માટે સંપૂર્ણ તૈયાર પીડીએફ કિટ અને દસ્તાવેજ માર્ગદર્શિકા જુઓ.',
  },
];

const FAQ_ITEMS = [
  {
    qEn: 'Is Setu AI completely free to use?',
    qGu: 'શું સેતુ AI નો ઉપયોગ કરવા માટે કોઈ ફી ચૂકવવી પડે છે?',
    aEn: 'Yes. Setu AI is 100% free for Indian farmers, village VCEs, and citizens. There are no subscription charges, registration fees, or middleman commissions.',
    aGu: 'ના, સેતુ AI ખેડૂતો માટે ૧૦૦% સંપૂર્ણ મફત છે. કોઈપણ યોજના તપાસવા, પાત્રતા ગણવા કે પીડીએફ કિટ ડાઉનલોડ કરવા માટે એક પણ રૂપિયો ચૂકવવો પડતો નથી.',
  },
  {
    qEn: 'Do I need to create an account to explore the platform?',
    qGu: 'શું મારે વેબસાઇટ જોવા માટે ખાતું (Account) બનાવવું જરૂરી છે?',
    aEn: 'No account is needed to browse all 929+ schemes, ask the AI assistant, or check APMC Mandi rates and center locations. Signing up is optional for saving your profile and eligibility reports.',
    aGu: 'ના! તમે ડેશબોર્ડમાં સીધા ગેસ્ટ (અતિથિ) તરીકે પ્રવેશીને તમામ યોજનાઓ અને AI સહાયક વાપરી શકો છો. જો તમે તમારી જમીનની માહિતી સાચવી રાખવા માંગતા હોવ તો મફત રજીસ્ટ્રેશન કરી શકો છો.',
  },
  {
    qEn: 'Which documents are usually required for agricultural subsidies?',
    qGu: 'સરકારી સબસિડીની અરજી માટે સામાન્ય રીતે કયા દસ્તાવેજોની જરૂર પડે છે?',
    aEn: 'Most schemes require: (1) 7/12 & 8-A land records / RoR, (2) Aadhaar Card, (3) Aadhaar-seeded Bank Passbook with IFSC, (4) Caste certificate (for SC/ST/OBC benefits), and (5) Aadhaar-linked mobile number.',
    aGu: 'મુખ્ય દસ્તાવેજોમાં: (૧) જમીનનો ૭/૧૨ અને ૮-અ ઉતારો, (૨) આધાર કાર્ડ, (૩) બેંક પાસબુક (Aadhaar સાથે લિંક), (૪) જાતિનું પ્રમાણપત્ર (જો લાગુ પડતું હોય), અને (૫) મોબાઈલ નંબર જે આધાર સાથે જોડાયેલ હોય.',
  },
  {
    qEn: 'Does Setu AI submit the application directly to the government?',
    qGu: 'શું સેતુ AI સીધી સરકારમાં અરજી જમા કરે છે?',
    aEn: 'Setu AI prepares your eligibility assessment and document checklist, then connects you directly to official government portals (i-Khedut, PM-KISAN, PMFBY) or helps you submit with your printed kit at a local CSC.',
    aGu: 'સેતુ AI એ પાત્રતા વિશ્લેષણ અને કિટ તૈયાર કરતું એન્જિન છે. અંતિમ અરજી સબમિટ કરવા માટે સેતુ AI તમને સંબંધિત સત્તાવાર પોર્ટલ (જેમ કે i-Khedut, PM-KISAN વગેરે) ની સીધી લિંક આપે છે.',
  },
  {
    qEn: 'Who can I contact for official scheme support?',
    qGu: 'મને કોઈ ટેકનિકલ પ્રશ્ન અથવા યોજના વિશે મુશ્કેલી હોય તો કોનો સંપર્ક કરવો?',
    aEn: 'You can ask Krishi Sathi AI in your native language anytime, or dial the Government of India Kisan Call Center toll-free helpline at 1800-180-1551 (or 1551), available 24x7 across 22 languages.',
    aGu: 'તમે સેતુ AI માં કૃષિ સાથી AI સહાયકને તમારી ભાષામાં પૂછી શકો છો. ઉપરાંત, ભારત સરકારના કિસાન કોલ સેન્ટર ટોલ-ફ્રી નંબર ૧૮૦૦-૧૮૦-૧૫૫૧ (અથવા ૧૫૫૧) પર ૨૪x૭ નિઃશુલ્ક વાત કરી શકો છો.',
  },
];

const FOOTER_LINKS = [
  { href: 'https://pmkisan.gov.in', label: 'PM-KISAN' },
  { href: 'https://agricoop.nic.in', label: 'AgriCoop' },
  { href: 'https://digitalindia.gov.in', label: 'Digital India' },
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

  const toggleFaq = (index: number) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const isGujarati = currentLang === 'Gujarati';

  return (
    <div className="min-h-screen bg-[#fafaf9] dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors duration-200 overflow-x-hidden">
      {/* 1. CLEAN TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('landing');
            }}
            className="flex items-center space-x-2.5 cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-700 dark:bg-emerald-600 flex items-center justify-center text-white">
              <Sprout className="w-5 h-5" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
                Setu AI
              </span>
              <span className="hidden sm:inline text-xs font-medium text-slate-500 dark:text-slate-400">
                સેતુ • सेतु
              </span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center space-x-1 text-[13px] font-medium text-slate-600 dark:text-slate-300">
            {NAV_SECTIONS.map((nav) => (
              <a
                key={nav.href}
                href={nav.href}
                className="px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white transition"
              >
                {isGujarati ? nav.gu : nav.en}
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
                    className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg transition flex items-center space-x-1.5"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[110px]">{currentUser.full_name || 'Dashboard'}</span>
                  </button>
                  <button
                    onClick={onLogout}
                    className="px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg transition"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => onNavigate('login')}
                    className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                  >
                    Sign in
                  </button>
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg transition flex items-center space-x-1.5 whitespace-nowrap"
                  >
                    <span>Open App</span>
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
                  {isGujarati ? nav.gu : nav.mobileEn}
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
                <span>{isGujarati ? 'ડેશબોર્ડ ખોલો' : 'Open Eligibility Workspace'}</span>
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
                    <span>Sign in</span>
                  </button>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('signup');
                    }}
                    className="py-2 px-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-xs rounded-lg flex items-center justify-center space-x-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Register</span>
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
                  Sign out
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 2. EDITORIAL HERO SECTION */}
      <section className="pt-14 pb-16 sm:pt-20 sm:pb-20 border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0b101b]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold border border-emerald-200/80 dark:border-emerald-800/70">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              <span>
                {isGujarati
                  ? 'ભારતીય ખેડૂતો માટે સત્તાવાર કૃષિ સહાય માર્ગદર્શક'
                  : 'Indian Agricultural Welfare & Subsidy Intelligence'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-slate-900 dark:text-white">
              {isGujarati ? (
                <>
                  ખેડૂતો અને સરકારી સબસિડી વચ્ચેનો{' '}
                  <span className="text-emerald-700 dark:text-emerald-400">
                    વિશ્વસનીય ડિજિટલ સેતુ
                  </span>
                </>
              ) : (
                <>
                  Find every agricultural subsidy you qualify for,{' '}
                  <span className="text-emerald-700 dark:text-emerald-400">
                    in under a minute.
                  </span>
                </>
              )}
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              {isGujarati
                ? 'સેતુ AI ખેડૂતોને તેમની જમીન, પાક અને શ્રેણી મુજબ મળવાપાત્ર ૯૨૯+ કેન્દ્રીય અને રાજ્ય સબસિડીઓની પાત્રતા ગણતરી, 7/12 દસ્તાવેજ સ્કેન અને સત્તાવાર અરજી માર્ગદર્શન ૧૦૦% મફતમાં પૂરું પાડે છે.'
                : 'Setu AI translates 929+ Central and State government scheme rulebooks into clear eligibility matches, 7/12 land-record OCR auto-fill, live APMC mandi prices, and multilingual AI guidance — with zero middlemen.'}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('dashboard')}
                className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm rounded-xl shadow-sm transition flex items-center justify-center space-x-2"
              >
                <span>{isGujarati ? 'ખેડૂત ડેશબોર્ડ ખોલો' : 'Check Eligibility Now'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <a
                href="#how-to-use"
                className="px-5 py-3 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-sm rounded-xl border border-slate-300 dark:border-slate-700 transition flex items-center justify-center space-x-2"
              >
                <BookOpen className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                <span>{isGujarati ? 'ઉપયોગ માર્ગદર્શિકા' : 'How it works'}</span>
              </a>

              {!currentUser && (
                <button
                  onClick={() => onNavigate('signup')}
                  className="px-5 py-3 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-sm rounded-xl transition flex items-center justify-center space-x-2"
                >
                  <UserPlus className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>{isGujarati ? 'મફત રજીસ્ટ્રેશન' : 'Create Profile'}</span>
                </button>
              )}
            </div>

            {/* Instant Global Demo Strip */}
            <div className="pt-3">
              <div className="inline-flex flex-col sm:flex-row items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {isGujarati ? 'લોગિન વગર તરત અજમાવો:' : 'Instant Global Demo (no sign-in needed):'}
                </span>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {INSTANT_DEMO_ACTIONS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.tab}
                        onClick={() => onNavigate('dashboard', item.tab)}
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-200 hover:text-emerald-800 dark:hover:text-emerald-300 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition flex items-center space-x-1.5"
                      >
                        <Icon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        <span>{isGujarati ? item.gu : item.en}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TRUST METRICS RIBBON */}
      <section className="border-b border-slate-200/80 dark:border-slate-800/80 bg-[#fafaf9] dark:bg-[#090d16] py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center md:divide-x divide-slate-200 dark:divide-slate-800">
            {TRUST_METRICS.map((m) => (
              <div key={m.value} className="px-2">
                <span className="block text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {m.value}
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 block">
                  {isGujarati ? m.gu : m.en}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PLATFORM INTRODUCTION */}
      <section id="about-platform" className="py-16 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            Platform Architecture
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
            {isGujarati ? 'સેતુ AI શું છે અને ખેડૂતોને કઈ રીતે મદદ કરે છે?' : 'Built for clarity, accuracy, and rural accessibility'}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2.5 leading-relaxed">
            {isGujarati
              ? 'હજારો સરકારી યોજનાઓ હોવા છતાં, માહિતીના અભાવ અને વચેટીયાઓના કારણે લાખો ખેડૂતો તેમના હકની સબસિડી મેળવી શકતા નથી. સેતુ AI આ સમસ્યાનો કાયમી ડિજિટલ ઉકેલ છે.'
              : 'Millions of farmers miss subsidies due to fragmented PDFs and middlemen. Setu AI pairs deterministic rule matching with multilingual guidance.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLATFORM_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.titleEn}
                className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
              >
                <div className="space-y-3.5">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/60 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {isGujarati ? pillar.titleGu : pillar.titleEn}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isGujarati ? pillar.descGu : pillar.descEn}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 mr-1.5 shrink-0" />
                  <span>{pillar.badge}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. HOW TO USE SECTION */}
      <section id="how-to-use" className="py-16 sm:py-20 bg-white dark:bg-[#0b101b] border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              Workflow
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
              {isGujarati ? 'સેતુ AI નો ઉપયોગ કેવી રીતે કરવો?' : 'From land profile to official submission in 4 steps'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
              {isGujarati
                ? 'કોઈ જટિલ પ્રક્રિયા નથી. માત્ર થોડી મિનિટોમાં તમારી સબસિડી પાત્રતા ચકાસો અને અરજીની તૈયારી કરો.'
                : 'Designed so farmers, village VCEs, and agriculture officers can verify eligibility in seconds.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_TO_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-[#fafaf9] dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/70 px-2.5 py-1 rounded-md border border-emerald-200/70 dark:border-emerald-800/60">
                        Step {item.step}
                      </span>
                      <Icon className="w-4 h-4 text-slate-400" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {isGujarati ? item.titleGu : item.titleEn}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {isGujarati ? item.descGu : item.descEn}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {item.meta}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10">
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm rounded-xl transition inline-flex items-center space-x-2"
            >
              <span>{isGujarati ? 'ડેશબોર્ડ ખોલો' : 'Open Eligibility Workspace'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. CORE CAPABILITIES */}
      <section id="core-features" className="py-16 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            Modules
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
            {isGujarati ? 'સેતુ AI માં ઉપલબ્ધ મુખ્ય ડિજિટલ સાધનો' : 'Six integrated tools in one workspace'}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
            {isGujarati
              ? 'યોજના શોધવાથી લઈને મંડી ભાવ અને હવામાન સુધી, ખેડૂત માટે જરૂરી તમામ સાધનો એક જ સ્થળે.'
              : 'Click any module below to jump straight into the live interactive tool.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CORE_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.tab + feat.titleEn}
                onClick={() => onNavigate('dashboard', feat.tab)}
                className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-600/60 dark:hover:border-emerald-500/60 cursor-pointer transition group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition shrink-0" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                  {isGujarati ? feat.titleGu : feat.titleEn}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isGujarati ? feat.descGu : feat.descEn}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. FAQ SECTION */}
      <section id="faq-section" className="py-16 sm:py-20 bg-white dark:bg-[#0b101b] border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              FAQ
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
              {isGujarati ? 'વારંવાર પૂછાતા પ્રશ્નો' : 'Common questions'}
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
                    <span>{isGujarati ? faq.qGu : faq.qEn}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-emerald-700 dark:text-emerald-400' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pr-6">
                      {isGujarati ? faq.aGu : faq.aEn}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. BOTTOM CALLOUT */}
      <section className="py-14 sm:py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 dark:bg-slate-900 border border-slate-800 rounded-2xl p-8 sm:p-12 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Free Public Service
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {isGujarati
                ? 'આજે જ તમારા ખેતર માટે મળવાપાત્ર સબસિડીઓ શોધો'
                : 'Check your eligible farmland subsidies now'}
            </h2>
            <p className="text-slate-300 text-sm">
              {isGujarati
                ? 'ઝીરો ખર્ચ, કોઈ એજન્ટ નહીં. સેતુ AI ડેશબોર્ડ ખોલો અને સરકારી યોજનાઓનો લાભ મેળવો.'
                : 'Zero subscription fees, zero middlemen. Open the workspace to evaluate 929+ schemes.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl transition flex items-center justify-center space-x-2"
            >
              <span>{isGujarati ? 'ડેશબોર્ડ ખોલો' : 'Launch Workspace'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <a
              href="tel:1551"
              className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm rounded-xl border border-slate-700 transition flex items-center justify-center space-x-2"
            >
              <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Helpline 1551</span>
            </a>
          </div>
        </div>
      </section>

      {/* 9. FOOTER */}
      <footer className="bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400 py-10 border-t border-slate-200 dark:border-slate-800 text-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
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
                <span>{isGujarati ? 'WhatsApp પર શેર કરો' : 'Share on WhatsApp'}</span>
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
            <span className="font-semibold text-slate-700 dark:text-slate-300">Popular Schemes:</span>
            <a href="/scheme/1" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">PM-KISAN</a>
            <a href="/scheme/2" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">PMFBY Crop Insurance</a>
            <a href="/scheme/3" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Kisan Credit Card (KCC)</a>
            <a href="/scheme/4" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">Soil Health Card</a>
            <a href="/scheme/5" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition">PMKSY Micro-Irrigation</a>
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

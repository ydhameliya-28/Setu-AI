import ENGLISH_PACK from './locales/english';

export const TRANSLATIONS: Record<string, Record<string, string>> = {
  English: ENGLISH_PACK,
};

const KNOWN_LANGUAGES = new Set<string>([
  'English',
  'Gujarati',
  'Hindi',
  'Marathi',
  'Punjabi',
  'Bengali',
  'Telugu',
  'Tamil',
  'Kannada',
  'Malayalam',
  'Odia',
]);

const LOCALE_LOADERS: Record<string, () => Promise<{ default: Record<string, string> }>> = {
  Gujarati: () => import('./locales/gujarati'),
  Hindi: () => import('./locales/hindi'),
  Marathi: () => import('./locales/marathi'),
  Punjabi: () => import('./locales/punjabi'),
  Bengali: () => import('./locales/bengali'),
  Telugu: () => import('./locales/telugu'),
  Tamil: () => import('./locales/tamil'),
  Kannada: () => import('./locales/kannada'),
  Malayalam: () => import('./locales/malayalam'),
  Odia: () => import('./locales/odia'),
};

const IN_FLIGHT_LOADS: Partial<Record<string, Promise<void>>> = {};

export function isLanguageLoaded(lang: string): boolean {
  return Boolean(TRANSLATIONS[lang]);
}

/**
 * Dynamically fetches and caches a regional language dictionary on demand
 * so initial page load only bundles English (~9 KB gzipped).
 */
export async function ensureLanguageLoaded(lang: string): Promise<void> {
  if (!lang || lang === 'English' || TRANSLATIONS[lang]) return;
  const loader = LOCALE_LOADERS[lang];
  if (!loader) return;

  if (!IN_FLIGHT_LOADS[lang]) {
    IN_FLIGHT_LOADS[lang] = loader()
      .then((mod) => {
        if (mod?.default) {
          TRANSLATIONS[lang] = mod.default;
        }
      })
      .finally(() => {
        delete IN_FLIGHT_LOADS[lang];
      });
  }
  await IN_FLIGHT_LOADS[lang];
}

const KEY_ALIASES: Record<string, string> = {
  nav_check_eligibility: 'nav_eligibility',
  nav_ai_chat: 'nav_chat',
  nav_mandi_bhav: 'nav_mandi',
  nav_csc_locator: 'nav_locator',
  nav_browse_schemes: 'nav_schemes',
};

export function getText(arg1: string, arg2: string): string {
  let lang = 'English';
  let key = '';

  if (KNOWN_LANGUAGES.has(arg1)) {
    lang = arg1;
    key = arg2;
  } else if (KNOWN_LANGUAGES.has(arg2)) {
    lang = arg2;
    key = arg1;
  } else {
    key = arg1;
    lang = arg2;
  }

  const canonicalKey = KEY_ALIASES[key] || key;
  const selectedLang = TRANSLATIONS[lang] || TRANSLATIONS['English'];
  return (
    selectedLang[key] ||
    selectedLang[canonicalKey] ||
    TRANSLATIONS['English'][key] ||
    TRANSLATIONS['English'][canonicalKey] ||
    key
  );
}

const SPEECH_LOCALE_MAP: Record<string, string> = {
  Gujarati: 'gu-IN',
  Hindi: 'hi-IN',
  Marathi: 'mr-IN',
  Punjabi: 'pa-IN',
  Bengali: 'bn-IN',
  Telugu: 'te-IN',
  Tamil: 'ta-IN',
  Kannada: 'kn-IN',
  Malayalam: 'ml-IN',
  Odia: 'or-IN',
};

export function getSpeechLocale(lang: string): string {
  return SPEECH_LOCALE_MAP[lang] || 'en-IN';
}

export function speakWithBrowserTts(
  text: string,
  lang: string,
  options?: { stripMarkdown?: boolean; onUnsupported?: () => void }
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onUnsupported?.();
    return false;
  }
  const spokenText = options?.stripMarkdown
    ? text.replace(/[*_#~`\[\]\(\)]/g, '').replace(/https?:\/\/\S+/g, '')
    : text;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(spokenText);
  utterance.lang = getSpeechLocale(lang);
  window.speechSynthesis.speak(utterance);
  return true;
}

export function pickLocale(
  lang: string,
  variants: {
    en: string;
    gu?: string;
    hi?: string;
    mr?: string;
    pa?: string;
    bn?: string;
    te?: string;
    ta?: string;
    kn?: string;
    ml?: string;
    or?: string;
  }
): string {
  const codeMap: Record<string, keyof typeof variants> = {
    Gujarati: 'gu',
    Hindi: 'hi',
    Marathi: 'mr',
    Punjabi: 'pa',
    Bengali: 'bn',
    Telugu: 'te',
    Tamil: 'ta',
    Kannada: 'kn',
    Malayalam: 'ml',
    Odia: 'or',
  };
  const key = codeMap[lang];
  return (key && variants[key]) || variants.en;
}

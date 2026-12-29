/**
 * Direct Application Form links for Central and State government schemes.
 * Single source of truth for scheme portal routing and external URL sanitization.
 */

import {
  IKHEDUT_PORTAL_URL,
  StatePortalInfo,
  getStatePortalInfo,
} from './regionalLocation';

export { IKHEDUT_PORTAL_URL };

interface FormRule {
  url: string;
  keywords: string[];
  rootAliases?: string[];
}

const PM_KISAN_URL = 'https://pmkisan.gov.in/RegistrationFormNew.aspx';
const PMFBY_URL = 'https://pmfby.gov.in/farmerRegistrationForm';
const KCC_URL = 'https://www.myscheme.gov.in/schemes/kcc';
const SOIL_HEALTH_URL = 'https://soilhealth.dac.gov.in/public-reports/farmer-corner';
const PM_KUSUM_URL = 'https://pmkusum.mnre.gov.in/landing-page/';
const ENAM_URL = 'https://enam.gov.in/web/stakeholders_registration/farmer';
const SMAM_URL = 'https://agrimachinery.nic.in/Farmer/Management/Index';
const AIF_URL = 'https://agriinfra.dac.gov.in/Home/BeneficiaryRegistration';

const GUJARAT_GENERIC_KEYWORDS = [
  'tractor', 'drip', 'sprinkler', 'fencing', 'tar fencing',
  'gau mata', 'jivaamrit', 'organic farming', 'pipeline', 'submersible', 'sahay',
];

const FORM_RULES: FormRule[] = [
  // Specific Central Schemes
  {
    url: PM_KISAN_URL,
    keywords: ['pm-kisan', 'pmkisan', 'kisan samman nidhi', 'kisan samman'],
    rootAliases: ['https://pmkisan.gov.in', 'https://pmkisan.gov.in/'],
  },
  {
    url: PMFBY_URL,
    keywords: ['fasal bima', 'pmfby', 'crop insurance'],
    rootAliases: ['https://pmfby.gov.in', 'https://pmfby.gov.in/'],
  },
  { url: KCC_URL, keywords: ['kisan credit card', 'kcc'] },
  { url: SOIL_HEALTH_URL, keywords: ['soil health card', 'soil health'] },
  { url: PM_KUSUM_URL, keywords: ['kusum', 'solar pump'] },
  { url: ENAM_URL, keywords: ['e-nam', 'enam', 'national agriculture market'] },
  { url: SMAM_URL, keywords: ['mechanization', 'smam', 'agrimachinery'] },
  { url: AIF_URL, keywords: ['agriculture infrastructure fund', 'aif'] },
  { url: 'https://ahidf.udyamimitra.in/', keywords: ['ahidf'] },
  { url: 'https://pmmsy.dof.gov.in/', keywords: ['matsya sampada', 'pmmsy'] },
  { url: 'https://pmksy.gov.in/', keywords: ['sinchayee', 'pmksy'] },
  { url: 'https://pgsindia-ncof.gov.in/', keywords: ['paramparagat', 'pkvy'] },

  // Explicit State Portals
  {
    url: IKHEDUT_PORTAL_URL,
    keywords: ['ikhedut', 'i-khedut', 'gujarat', 'khedut'],
    rootAliases: ['https://ikhedut.gujarat.gov.in', 'https://ikhedut.gujarat.gov.in/'],
  },
  { url: 'https://mahadbt.maharashtra.gov.in/Farmer/Login/Login', keywords: ['mahadbt', 'maharashtra'] },
  { url: 'https://agriculture.up.gov.in/', keywords: ['upagriculture', 'uttar pradesh'] },
  { url: 'https://dbtagriculture.bihar.gov.in/RegFarmer.aspx', keywords: ['dbtagriculture', 'bihar'] },
  { url: 'https://rajkisan.rajasthan.gov.in/Farmer/Login', keywords: ['rajkisan', 'rajasthan'] },
  { url: 'https://fruits.karnataka.gov.in/OnlineUserLogin.aspx', keywords: ['fruits', 'karnataka'] },
  { url: 'https://fasal.haryana.gov.in/farmer/farmerregistration', keywords: ['fasal.haryana', 'haryana'] },
  { url: 'https://agri.punjab.gov.in/', keywords: ['agrimachinerypb', 'punjab'] },
  { url: 'https://www.tnagrisnet.tn.gov.in/', keywords: ['tnagrisnet', 'uzhavan', 'tamil nadu'] },
  { url: 'https://ysrrythubharosa.ap.gov.in/', keywords: ['rythu bharosa', 'andhra pradesh'] },
  { url: 'https://rythubandhu.telangana.gov.in/', keywords: ['rythu bandhu', 'telangana'] },
  { url: 'https://krishakbandhu.wb.gov.in/', keywords: ['krishak bandhu', 'west bengal'] },
  { url: 'https://cmkisan.odisha.gov.in/', keywords: ['kalia', 'cm-kisan', 'cmkisan', 'odisha'] },
  { url: 'https://farmer.mpdage.org/', keywords: ['mpdage', 'saara.mp', 'madhya pradesh'] },
  { url: 'https://keralaagriculture.gov.in/', keywords: ['keralaagriculture', 'aims.kerala', 'kerala'] },
];

export const DIRECT_FORM_MAP: Record<string, string> = Object.fromEntries(
  FORM_RULES.flatMap((rule) => rule.keywords.map((kw) => [kw, rule.url]))
);

/** Returns true if a scheme belongs to Gujarat / i-Khedut portal. */
export function isGujaratIkhedutScheme(scheme: {
  state?: string;
  scheme_name?: string;
  application_link?: string;
}): boolean {
  return (
    scheme.state === 'Gujarat' ||
    (scheme.scheme_name || '').toLowerCase().includes('ikhedut') ||
    (scheme.scheme_name || '').toLowerCase().includes('i-khedut') ||
    (scheme.application_link || '').toLowerCase().includes('ikhedut')
  );
}

/**
 * Returns the authentic official State Portal metadata for a scheme card badge/CTA,
 * or null for Pan-India central schemes.
 */
export function getSchemePortalBadge(scheme: {
  state?: string;
  scheme_name?: string;
  application_link?: string;
}): StatePortalInfo | null {
  if (isGujaratIkhedutScheme(scheme)) {
    return getStatePortalInfo('Gujarat');
  }
  const st = (scheme.state || '').trim();
  if (!st || st.toLowerCase() === 'all india') {
    return null;
  }
  return getStatePortalInfo(st);
}

/**
 * Resolves a scheme name and raw link to its direct online application form page.
 */
export function getDirectApplicationFormLink(
  schemeName: string,
  rawLink?: string,
  state?: string
): string {
  const name = (schemeName || '').toLowerCase();
  const link = (rawLink || '').toLowerCase();
  const st = (state || '').trim().toLowerCase();

  for (const rule of FORM_RULES) {
    if (rule.keywords.some((kw) => name.includes(kw) || link.includes(kw) || st === kw)) {
      return rule.url;
    }
  }

  // Only route generic subsidy keywords (tractor, drip, fencing) to i-Khedut when scheme is Gujarat or unspecified
  if ((!st || st === 'gujarat') && GUJARAT_GENERIC_KEYWORDS.some((kw) => name.includes(kw))) {
    return IKHEDUT_PORTAL_URL;
  }

  if (rawLink && rawLink.trim().length > 0) {
    const clean = rawLink.trim();
    const matchedAlias = FORM_RULES.find((r) => r.rootAliases?.includes(clean));
    return matchedAlias ? matchedAlias.url : clean;
  }

  if (state && st !== 'all india') {
    return getStatePortalInfo(state).url;
  }

  return 'https://www.myscheme.gov.in/';
}

/**
 * Validates that an external link uses a safe protocol (https/http only)
 * to block javascript:, data:, or vbscript: XSS vectors.
 */
export function sanitizeExternalUrl(url: string | undefined | null): string {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // invalid URL
  }
  return '#';
}

export const SITE_URL = 'https://setu-ai-gold.vercel.app';

/** Builds a safe pre-filled WhatsApp share link for viral farmer sharing. */
export function buildWhatsAppShareUrl(customText?: string): string {
  const defaultMsg =
    `🌾 Check which 990+ Schemes (48+ Central Ministry Schemes & 940+ State-specific Schemes) you qualify for in 1 minute (100% Free, 11 Languages):\n${SITE_URL}`;
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(customText || defaultMsg)}`;
}

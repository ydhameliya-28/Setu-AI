import { INDIAN_STATES } from './fallbackData';
import { getDistrictsForState } from './stateDistricts';
import { IKHEDUT_PORTAL_URL } from './schemeLinks';

export interface RegionalLocation {
  state: string;
  district: string;
}

export interface StatePortalInfo {
  name: string;
  shortLabel: string;
  url: string;
  domain: string;
}

/**
 * Default State & agricultural hub district mapped for each supported UI language.
 */
export const LANGUAGE_DEFAULT_LOCATION: Record<string, RegionalLocation> = {
  English: { state: 'Gujarat', district: 'Rajkot' },
  Gujarati: { state: 'Gujarat', district: 'Rajkot' },
  Marathi: { state: 'Maharashtra', district: 'Nashik' },
  Punjabi: { state: 'Punjab', district: 'Ludhiana' },
  Hindi: { state: 'Uttar Pradesh', district: 'Lucknow' },
  Tamil: { state: 'Tamil Nadu', district: 'Coimbatore' },
  Telugu: { state: 'Andhra Pradesh', district: 'Guntur' },
  Bengali: { state: 'West Bengal', district: 'Hooghly' },
  Kannada: { state: 'Karnataka', district: 'Bengaluru Rural' },
  Malayalam: { state: 'Kerala', district: 'Thrissur' },
  Odia: { state: 'Odisha', district: 'Cuttack' },
};

const STATE_PORTALS: Record<string, StatePortalInfo> = {
  Gujarat: {
    name: 'i-Khedut Portal (Gujarat)',
    shortLabel: 'i-Khedut',
    url: IKHEDUT_PORTAL_URL,
    domain: 'ikhedut.gujarat.gov.in',
  },
  Maharashtra: {
    name: 'MahaDBT Farmer Portal (Maharashtra)',
    shortLabel: 'MahaDBT',
    url: 'https://mahadbt.maharashtra.gov.in/Farmer/Login/Login',
    domain: 'mahadbt.maharashtra.gov.in',
  },
  Punjab: {
    name: 'Punjab Agriculture Portal',
    shortLabel: 'Punjab Agri',
    url: 'https://agri.punjab.gov.in/',
    domain: 'agri.punjab.gov.in',
  },
  'Uttar Pradesh': {
    name: 'UP Agriculture DBT Portal',
    shortLabel: 'UP Agriculture',
    url: 'https://agriculture.up.gov.in/',
    domain: 'agriculture.up.gov.in',
  },
  'Madhya Pradesh': {
    name: 'MP Krishi / e-Krishi Yantra',
    shortLabel: 'MP Krishi',
    url: 'https://farmer.mpdage.org/',
    domain: 'farmer.mpdage.org',
  },
  Rajasthan: {
    name: 'RajKisan Sathi Portal (Rajasthan)',
    shortLabel: 'RajKisan',
    url: 'https://rajkisan.rajasthan.gov.in/Farmer/Login',
    domain: 'rajkisan.rajasthan.gov.in',
  },
  'Tamil Nadu': {
    name: 'Tamil Nadu Uzhavan / AGRISNET',
    shortLabel: 'TN AGRISNET',
    url: 'https://www.tnagrisnet.tn.gov.in/',
    domain: 'tnagrisnet.tn.gov.in',
  },
  'Andhra Pradesh': {
    name: 'AP Rythu Bharosa Portal',
    shortLabel: 'Rythu Bharosa',
    url: 'https://ysrrythubharosa.ap.gov.in/',
    domain: 'ysrrythubharosa.ap.gov.in',
  },
  Telangana: {
    name: 'Telangana Rythu Bandhu Portal',
    shortLabel: 'Rythu Bandhu',
    url: 'https://rythubandhu.telangana.gov.in/',
    domain: 'rythubandhu.telangana.gov.in',
  },
  'West Bengal': {
    name: 'Krishak Bandhu (West Bengal)',
    shortLabel: 'Krishak Bandhu',
    url: 'https://krishakbandhu.wb.gov.in/',
    domain: 'krishakbandhu.wb.gov.in',
  },
  Karnataka: {
    name: 'FRUITS Karnataka Farmer Portal',
    shortLabel: 'FRUITS KA',
    url: 'https://fruits.karnataka.gov.in/OnlineUserLogin.aspx',
    domain: 'fruits.karnataka.gov.in',
  },
  Kerala: {
    name: 'KATHIR Kerala Agriculture Portal',
    shortLabel: 'KATHIR Kerala',
    url: 'https://keralaagriculture.gov.in/',
    domain: 'keralaagriculture.gov.in',
  },
  Odisha: {
    name: 'CM-KISAN / Krushak Odisha',
    shortLabel: 'Krushak Odisha',
    url: 'https://cmkisan.odisha.gov.in/',
    domain: 'cmkisan.odisha.gov.in',
  },
  Bihar: {
    name: 'DBT Agriculture Bihar',
    shortLabel: 'Bihar DBT',
    url: 'https://dbtagriculture.bihar.gov.in/RegFarmer.aspx',
    domain: 'dbtagriculture.bihar.gov.in',
  },
  Haryana: {
    name: 'Meri Fasal Mera Byora (Haryana)',
    shortLabel: 'MFMB Haryana',
    url: 'https://fasal.haryana.gov.in/farmer/farmerregistration',
    domain: 'fasal.haryana.gov.in',
  },
};

export function getDefaultLocationForLanguage(lang: string): RegionalLocation {
  return LANGUAGE_DEFAULT_LOCATION[lang] || LANGUAGE_DEFAULT_LOCATION.English;
}

export function resolveValidDistrict(state: string, preferredDistrict?: string): string {
  const safeState = INDIAN_STATES.includes(state) ? state : 'Gujarat';
  const list = getDistrictsForState(safeState);
  if (preferredDistrict) {
    const cleanPref = preferredDistrict.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase();
    const matched = list.find(
      (d) =>
        d.toLowerCase() === preferredDistrict.toLowerCase() ||
        d.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase() === cleanPref
    );
    if (matched) return matched;
  }
  return list[0] || 'Rajkot';
}

export function getStatePortalInfo(state?: string): StatePortalInfo {
  if (state && STATE_PORTALS[state]) {
    return STATE_PORTALS[state];
  }
  const label = state && state !== 'All India' ? `${state} Agriculture Portal` : 'MyScheme National Portal';
  return {
    name: label,
    shortLabel: state || 'MyScheme',
    url: 'https://www.myscheme.gov.in/',
    domain: 'myscheme.gov.in',
  };
}

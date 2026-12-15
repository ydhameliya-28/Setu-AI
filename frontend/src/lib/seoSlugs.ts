import { INDIAN_STATES } from './fallbackData';
import { STATE_DISTRICTS } from './stateDistricts';
import type { CatalogScheme } from './schemeCatalog';

/** Converts arbitrary text into a clean lowercase URL slug. */
export function toSlug(input: string): string {
  return (input || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

/** Builds the readable slug segment for a scheme (e.g. "1-pm-kisan-samman-nidhi"). */
export function getSchemeSlugSegment(scheme: { id: number; scheme_name: string }): string {
  const titleSlug = toSlug(scheme.scheme_name).slice(0, 68).replace(/-+$/g, '');
  return titleSlug ? `${scheme.id}-${titleSlug}` : String(scheme.id);
}

/** Builds the canonical internal path for a scheme detail page. */
export function getSchemePath(scheme: { id: number; scheme_name: string }): string {
  return `/scheme/${getSchemeSlugSegment(scheme)}`;
}

/** Extracts the numeric scheme ID from either "/scheme/42" or "/scheme/42-pm-kisan". */
export function extractSchemeIdFromParam(param: string): number | null {
  const match = /^(\d+)(?:-.*)?$/.exec((param || '').trim());
  if (!match) return null;
  const parsed = parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export interface StateSlugEntry {
  name: string;
  slug: string;
}

const ALL_STATE_NAMES = ['All India', ...INDIAN_STATES];

export function getAllStateSlugs(): StateSlugEntry[] {
  return ALL_STATE_NAMES.map((name) => ({
    name,
    slug: toSlug(name),
  }));
}

export function findStateBySlug(slug: string): string | null {
  const normalized = toSlug(decodeURIComponent(slug || ''));
  const found = getAllStateSlugs().find((entry) => entry.slug === normalized);
  return found ? found.name : null;
}

export function getDistrictSlug(districtName: string): string {
  return toSlug(districtName.replace(/\s*\([^)]*\)/g, '').trim() || districtName);
}

export function findDistrictBySlug(stateName: string, districtSlug: string): string | null {
  const districts = STATE_DISTRICTS[stateName] || [];
  const target = toSlug(decodeURIComponent(districtSlug || ''));
  for (const d of districts) {
    if (toSlug(d) === target || getDistrictSlug(d) === target) {
      return d;
    }
  }
  return null;
}

/** Priority agricultural hub districts pre-rendered statically and highlighted in sitemap. */
export const TOP_MANDI_DISTRICTS: Array<{ state: string; district: string }> = [
  { state: 'Gujarat', district: 'Rajkot' },
  { state: 'Gujarat', district: 'Gondal' },
  { state: 'Gujarat', district: 'Unjha' },
  { state: 'Gujarat', district: 'Ahmedabad' },
  { state: 'Gujarat', district: 'Surat' },
  { state: 'Gujarat', district: 'Junagadh' },
  { state: 'Gujarat', district: 'Mehsana' },
  { state: 'Gujarat', district: 'Amreli' },
  { state: 'Gujarat', district: 'Bhavnagar' },
  { state: 'Gujarat', district: 'Jamnagar' },
  { state: 'Maharashtra', district: 'Nashik' },
  { state: 'Maharashtra', district: 'Pune' },
  { state: 'Maharashtra', district: 'Nagpur' },
  { state: 'Maharashtra', district: 'Kolhapur' },
  { state: 'Maharashtra', district: 'Solapur' },
  { state: 'Rajasthan', district: 'Jaipur' },
  { state: 'Rajasthan', district: 'Kota' },
  { state: 'Rajasthan', district: 'Jodhpur' },
  { state: 'Rajasthan', district: 'Bikaner' },
  { state: 'Madhya Pradesh', district: 'Indore' },
  { state: 'Madhya Pradesh', district: 'Bhopal' },
  { state: 'Madhya Pradesh', district: 'Ujjain' },
  { state: 'Punjab', district: 'Ludhiana' },
  { state: 'Punjab', district: 'Amritsar' },
  { state: 'Punjab', district: 'Patiala' },
  { state: 'Haryana', district: 'Karnal' },
  { state: 'Haryana', district: 'Hisar' },
  { state: 'Uttar Pradesh', district: 'Lucknow' },
  { state: 'Uttar Pradesh', district: 'Agra' },
  { state: 'Uttar Pradesh', district: 'Varanasi' },
  { state: 'Bihar', district: 'Patna' },
  { state: 'Karnataka', district: 'Bengaluru Rural' },
  { state: 'Karnataka', district: 'Hubballi' },
  { state: 'Tamil Nadu', district: 'Coimbatore' },
  { state: 'Tamil Nadu', district: 'Madurai' },
  { state: 'Andhra Pradesh', district: 'Guntur' },
  { state: 'Telangana', district: 'Warangal' },
  { state: 'West Bengal', district: 'Hooghly' },
  { state: 'Odisha', district: 'Cuttack' },
  { state: 'Kerala', district: 'Thrissur' },
];

export type SchemeCategoryKey =
  | 'income-dbt'
  | 'machinery'
  | 'irrigation-solar'
  | 'insurance-credit'
  | 'seeds-soil-organic'
  | 'livestock-fisheries'
  | 'general';

export interface SchemeCategoryMeta {
  key: SchemeCategoryKey;
  label: string;
  regionalLabel: string;
}

export const SCHEME_CATEGORIES: Record<SchemeCategoryKey, SchemeCategoryMeta> = {
  'income-dbt': {
    key: 'income-dbt',
    label: 'Income Support & Direct Benefit (DBT)',
    regionalLabel: 'સીધી આર્થિક સહાય | प्रत्यक्ष लाभ (DBT)',
  },
  machinery: {
    key: 'machinery',
    label: 'Tractors, Tools & Farm Mechanization',
    regionalLabel: 'ટ્રેક્ટર અને ખેતી ઓજાર સહાય | कृषि यंत्र सब्सिडी',
  },
  'irrigation-solar': {
    key: 'irrigation-solar',
    label: 'Irrigation, Drip & Solar Pumps',
    regionalLabel: 'પિયત, ટપક અને સોલર પંપ | सिंचाई और सोलर पंप',
  },
  'insurance-credit': {
    key: 'insurance-credit',
    label: 'Crop Insurance, KCC & Interest Subsidy',
    regionalLabel: 'પાક વીમો અને કિસાન ક્રેડિટ | फसल बीमा और किसान क्रेडिट',
  },
  'seeds-soil-organic': {
    key: 'seeds-soil-organic',
    label: 'Seeds, Soil Health & Natural Farming',
    regionalLabel: 'બિયારણ, જમીન અને પ્રાકૃતિક ખેતી | बीज, मृदा और जैविक खेती',
  },
  'livestock-fisheries': {
    key: 'livestock-fisheries',
    label: 'Dairy, Livestock, Poultry & Fisheries',
    regionalLabel: 'પશુપાલન, ડેરી અને મત્સ્ય | पशुपालन, डेयरी और मत्स्य',
  },
  general: {
    key: 'general',
    label: 'Horticulture, Storage & Farmer Welfare',
    regionalLabel: 'બાગાયત અને અન્ય ખેડૂત યોજનાઓ | बागवानी व किसान कल्याण',
  },
};

export function categorizeScheme(scheme: CatalogScheme): SchemeCategoryMeta {
  const hay = `${scheme.scheme_name} ${scheme.description} ${scheme.benefit}`.toLowerCase();
  if (/(tractor|rotavator|thresher|harvester|machinery|smam|equipment|implement|drone|power tiller)/.test(hay)) {
    return SCHEME_CATEGORIES.machinery;
  }
  if (/(irrigation|drip|sprinkler|solar|kusum|pump|pipeline|borewell|water|micro-irrigation|pmksy)/.test(hay)) {
    return SCHEME_CATEGORIES['irrigation-solar'];
  }
  if (/(insurance|bima|pmfby|credit card|kcc|loan|interest subvention|debt)/.test(hay)) {
    return SCHEME_CATEGORIES['insurance-credit'];
  }
  if (/(dairy|cattle|cow|buffalo|livestock|poultry|goat|sheep|fish|matsya|piggery|beekeeping|animal)/.test(hay)) {
    return SCHEME_CATEGORIES['livestock-fisheries'];
  }
  if (/(seed|soil|fertilizer|organic|natural farming|pkvy|compost|vermicompost|jivaamrit|bio)/.test(hay)) {
    return SCHEME_CATEGORIES['seeds-soil-organic'];
  }
  if (/(pm-kisan|samman nidhi|income support|pension|maandhan|rythu|krishak|kalia|cm-kisan)/.test(hay)) {
    return SCHEME_CATEGORIES['income-dbt'];
  }
  return SCHEME_CATEGORIES.general;
}

/** Generates regional Gujarati + Hindi search keywords & summary text for scheme SEO. */
export function getMultilingualSchemeMeta(scheme: CatalogScheme) {
  const state = scheme.eligibility_rules?.state || 'All India';
  const category = categorizeScheme(scheme);

  const guState = state === 'Gujarat' ? 'ગુજરાત (i-Khedut)' : state === 'All India' ? 'ભારત સરકાર' : state;
  const hiState = state === 'Gujarat' ? 'गुजरात' : state === 'All India' ? 'केंद्र सरकार' : state;

  const keywords = [
    scheme.scheme_name,
    `${scheme.scheme_name} eligibility`,
    `${scheme.scheme_name} online apply`,
    `${state} farmer subsidy scheme`,
    category.label,
    'ખેડૂત યોજના',
    'સરકારી સહાય યોજના',
    'किसान सरकारी योजना',
    'कृषि सब्सिडी योजना',
    state === 'Gujarat' ? 'આઈ ખેડૂત પોર્ટલ યોજના' : `${state} kisan yojana`,
  ];

  const gujaratiSummary = `${scheme.scheme_name} (${guState}) — પાત્રતા, મળવાપાત્ર સબસિડી/લાભ, જરૂરી દસ્તાવેજો (૭/૧૨, આધાર કાર્ડ, બેંક પાસબુક) અને ઓનલાઇન અરજી કરવાની સંપૂર્ણ માહિતી.`;
  const hindiSummary = `${scheme.scheme_name} (${hiState}) — पात्रता नियम, सरकारी सब्सिडी/लाभ, आवश्यक दस्तावेज (आधार कार्ड, भूमि रिकॉर्ड, बैंक पासबुक) और ऑनलाइन आवेदन की पूरी जानकारी।`;

  return {
    keywords,
    category,
    gujaratiSummary,
    hindiSummary,
  };
}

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

/** High-value canonical short slugs for flagship Central and State schemes. */
export const SCHEME_ALIAS_TO_ID: Record<string, number> = {
  'pm-kisan': 1,
  'pm-kisan-samman-nidhi': 1,
  pmfby: 2,
  'kisan-credit-card': 3,
  'soil-health-card': 4,
  pmksy: 5,
  pkvy: 6,
  enam: 7,
  'pm-kusum': 11,
  'gujarat-ikhedut-yojana': 175,
  'ikhedut-tractor-subsidy-gujarat': 175,
  mahadbt: 350,
};

export const SCHEME_ID_TO_ALIAS: Record<number, string> = {
  1: 'pm-kisan',
  2: 'pmfby',
  3: 'kisan-credit-card',
  4: 'soil-health-card',
  5: 'pmksy',
  6: 'pkvy',
  7: 'enam',
  11: 'pm-kusum',
  175: 'gujarat-ikhedut-yojana',
  350: 'mahadbt',
};

/** Builds the clean SEO slug segment for any scheme under /schemes/<slug>. */
export function getSchemeSlugSegment(scheme: { id: number; scheme_name: string }): string {
  if (SCHEME_ID_TO_ALIAS[scheme.id]) {
    return SCHEME_ID_TO_ALIAS[scheme.id];
  }
  const titleSlug = toSlug(scheme.scheme_name).slice(0, 88).replace(/-+$/g, '');
  return titleSlug || `scheme-${scheme.id}`;
}

/** Builds the canonical internal path (/schemes/<slug>) for a scheme detail page. */
export function getSchemePath(scheme: { id: number; scheme_name: string }): string {
  return `/schemes/${getSchemeSlugSegment(scheme)}`;
}

/** Extracts a numeric scheme ID from "/scheme/42" or "/scheme/42-pm-kisan". */
export function extractSchemeIdFromParam(param: string): number | null {
  const match = /^(\d+)(?:-.*)?$/.exec((param || '').trim());
  if (!match) return null;
  const parsed = parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

/** Resolves a scheme by alias slug, full clean scheme slug, or numeric ID. */
export function findSchemeBySlugOrId(
  schemes: CatalogScheme[],
  slugOrId: string
): CatalogScheme | null {
  const normalized = toSlug(decodeURIComponent(slugOrId || ''));
  if (!normalized) return null;

  const aliasId = SCHEME_ALIAS_TO_ID[normalized];
  if (aliasId) {
    const byAlias = schemes.find((s) => s.id === aliasId);
    if (byAlias) return byAlias;
  }

  const byExactSlug = schemes.find((s) => toSlug(s.scheme_name) === normalized);
  if (byExactSlug) return byExactSlug;

  const byTruncatedSlug = schemes.find(
    (s) => toSlug(s.scheme_name).slice(0, 88).replace(/-+$/g, '') === normalized
  );
  if (byTruncatedSlug) return byTruncatedSlug;

  const numericId = extractSchemeIdFromParam(slugOrId);
  if (numericId) {
    return schemes.find((s) => s.id === numericId) || null;
  }

  return null;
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

/** Builds clean APMC market yard slug (e.g. "rajkot-apmc-bhav", "unjha-apmc-bhav"). */
export function getApmcSlug(districtName: string): string {
  return `${getDistrictSlug(districtName)}-apmc-bhav`;
}

export function findDistrictBySlug(stateName: string, districtSlug: string): string | null {
  const districts = STATE_DISTRICTS[stateName] || [];
  const target = toSlug(decodeURIComponent(districtSlug || '')).replace(/-apmc-bhav$/, '');
  for (const d of districts) {
    if (toSlug(d) === target || getDistrictSlug(d) === target) {
      return d;
    }
  }
  return null;
}

export const COMMODITY_APMC_SLUGS: Record<
  string,
  { state: string; district: string; commodityFocus: string }
> = {
  'unjha-jeera-bhav': {
    state: 'Gujarat',
    district: 'Unjha',
    commodityFocus: 'Cumin (Jeera) & Fennel',
  },
  'rajkot-cotton-bhav': {
    state: 'Gujarat',
    district: 'Rajkot',
    commodityFocus: 'Cotton (Kapas) & Groundnut',
  },
  'gondal-groundnut-bhav': {
    state: 'Gujarat',
    district: 'Gondal',
    commodityFocus: 'Groundnut & Cotton',
  },
};

/** Resolves "/mandi/rajkot-apmc-bhav" or "/mandi/unjha-jeera-bhav" to { state, district, commodityFocus? }. */
export function findDistrictByApmcSlug(
  slug: string
): { state: string; district: string; commodityFocus?: string } | null {
  const normalized = toSlug(decodeURIComponent(slug || ''));
  if (!normalized) return null;

  if (COMMODITY_APMC_SLUGS[normalized]) {
    return COMMODITY_APMC_SLUGS[normalized];
  }

  const isApmcSuffix = normalized.endsWith('-apmc-bhav');
  const cleanTarget = normalized.replace(/-apmc-bhav$/, '');

  // If no "-apmc-bhav" suffix and it's a state name, don't shadow the state page
  if (!isApmcSuffix && findStateBySlug(normalized)) {
    return null;
  }

  // Prioritize Gujarat & top states first so hubs like Surat/Rajkot/Unjha/Gondal resolve unambiguously
  const orderedStates = [
    'Gujarat',
    'Maharashtra',
    'Rajasthan',
    'Madhya Pradesh',
    'Punjab',
    'Uttar Pradesh',
    ...INDIAN_STATES.filter(
      (s) =>
        !['Gujarat', 'Maharashtra', 'Rajasthan', 'Madhya Pradesh', 'Punjab', 'Uttar Pradesh'].includes(s)
    ),
  ];

  for (const state of orderedStates) {
    const districts = STATE_DISTRICTS[state] || [];
    for (const d of districts) {
      if (getDistrictSlug(d) === cleanTarget || toSlug(d) === cleanTarget) {
        return { state, district: d };
      }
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
  { state: 'Gujarat', district: 'Vadodara' },
  { state: 'Gujarat', district: 'Anand' },
  { state: 'Gujarat', district: 'Patan' },
  { state: 'Gujarat', district: 'Morbi' },
  { state: 'Gujarat', district: 'Botad' },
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
    'આઈ ખેડૂત પોર્ટલ',
    'સબસિડી યોજના',
    'किसान सरकारी योजना',
    'कृषि सब्सिडी योजना',
    state === 'Gujarat' ? 'આઈ ખેડૂત પોર્ટલ યોજના' : `${state} kisan yojana`,
  ];

  const gujaratiSummary = `${scheme.scheme_name} (${guState}) — પાત્રતા, મળવાપાત્ર સબસિડી/લાભ, જરૂરી દસ્તાવેજો (૭/૧૨, ૮-અ ઉતારો, આધાર કાર્ડ, બેંક પાસબુક) અને ઓનલાઇન અરજી કરવાની સંપૂર્ણ માહિતી.`;
  const hindiSummary = `${scheme.scheme_name} (${hiState}) — पात्रता नियम, सरकारी सब्सिडी/लाभ, आवश्यक दस्तावेज (आधार कार्ड, भूमि रिकॉर्ड, बैंक पासबुक) और ऑनलाइन आवेदन की पूरी जानकारी।`;

  return {
    keywords,
    category,
    gujaratiSummary,
    hindiSummary,
  };
}

/** Generates tailored Required Documents & Step-by-Step Application Guide for SSR scheme pages. */
export function buildSchemeRichContent(scheme: CatalogScheme, portalName: string, portalDomain: string, docHint: string) {
  const state = (scheme.eligibility_rules?.state || 'All India').trim() || 'All India';
  const category = categorizeScheme(scheme);
  const nameLower = scheme.scheme_name.toLowerCase();

  const documents: string[] = [
    `Land Ownership Record: ${docHint}`,
    'Aadhaar Card (Linked with Active Mobile Number)',
    'Aadhaar-Seeded Bank Passbook / Cancelled Cheque (for Direct Benefit Transfer)',
    'Passport-Size Photograph of Applicant Farmer',
  ];

  if (scheme.eligibility_rules?.category && scheme.eligibility_rules.category !== 'Any') {
    documents.push(`Caste / Social Category Certificate (${scheme.eligibility_rules.category})`);
  } else {
    documents.push('Caste Certificate (if claiming SC/ST/OBC higher subsidy slab)');
  }

  if (/(tractor|machinery|rotavator|thresher|harvester|implement|pump|drip|sprinkler|pipeline)/.test(nameLower)) {
    documents.push('Authorized Dealer / Vendor Proforma Quotation & GST Invoice');
  }
  if (/(solar|kusum|pump|irrigation|pipeline|borewell|pond)/.test(nameLower)) {
    documents.push('Water Source / Borewell / Well Verification Certificate');
  }
  if (/(insurance|pmfby|bima|credit|kcc)/.test(nameLower)) {
    documents.push('Crop Sowing Certificate (Vavetar Dakhlo) from Talati / Gram Sevak');
  }
  if (/(dairy|cow|cattle|livestock|poultry|goat|fish)/.test(nameLower)) {
    documents.push('Animal Tagging / Veterinary Health Certificate (where applicable)');
  }

  const steps: Array<{ title: string; detail: string }> = [
    {
      title: 'Step 1: Verify Eligibility Free on Setu AI',
      detail: `Check your landholding, annual income, and category against ${scheme.scheme_name} rules using the Setu AI Eligibility Calculator before applying.`,
    },
    {
      title: 'Step 2: Keep Verified Documents Ready',
      detail: `Keep clear copies of your ${docHint}, Aadhaar Card, and Aadhaar-linked bank passbook ready (or scan your 7/12 & Aadhaar on Setu AI).`,
    },
    {
      title: `Step 3: Open Official Portal (${portalDomain})`,
      detail: `Visit ${portalName} or your nearest Gram Panchayat VCE / Jan Seva Kendra (CSC) to fill the online application form for ${state}.`,
    },
    {
      title: 'Step 4: Upload Proofs & Submit Form',
      detail: `Enter survey number, bank IFSC, and scheme details (${category.label}), upload required documents, and double-check mobile OTP verification.`,
    },
    {
      title: 'Step 5: Save Receipt & Track DBT Status',
      detail: 'Download or print the acknowledgment receipt number for taluka/district verification and Direct Benefit Transfer (DBT) tracking.',
    },
  ];

  return { documents, steps };
}

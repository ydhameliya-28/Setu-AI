import { INDIAN_STATES } from './fallbackData';
import { getDistrictsForState } from './stateDistricts';

export const IKHEDUT_PORTAL_URL =
  'https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx';

export interface RegionalLocation {
  state: string;
  district: string;
}

export interface StatePortalInfo {
  name: string;
  shortLabel: string;
  url: string;
  domain: string;
  description: string;
  docHint: string;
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
    description:
      'Official Gujarat government portal for tractor, wire fencing, drip-sprinkler irrigation, dairy, and water pipeline subsidies.',
    docHint: '7/12 & 8-A Land Record (AnyRoR)',
  },
  Maharashtra: {
    name: 'MahaDBT Farmer Portal (Maharashtra)',
    shortLabel: 'MahaDBT',
    url: 'https://mahadbt.maharashtra.gov.in/Farmer/Login/Login',
    domain: 'mahadbt.maharashtra.gov.in',
    description:
      'Official Maharashtra Direct Benefit Transfer portal for farm mechanization, drip irrigation, polyhouse, crop protection, and horticulture grants.',
    docHint: '7/12 Satbara & 8-A Extract (Mahabhulekh)',
  },
  Punjab: {
    name: 'Punjab Agriculture & Subsidy Portal',
    shortLabel: 'Punjab Agri',
    url: 'https://agri.punjab.gov.in/',
    domain: 'agri.punjab.gov.in',
    description:
      'Official Punjab portal for CRM farm machinery, laser land leveler, solar pump, and sustainable crop diversification subsidies.',
    docHint: 'Jamabandi / Fard Land Record',
  },
  'Uttar Pradesh': {
    name: 'UP Agriculture / DBT Portal',
    shortLabel: 'UP Agriculture',
    url: 'https://agriculture.up.gov.in/',
    domain: 'agriculture.up.gov.in',
    description:
      'Official Uttar Pradesh DBT Kisan portal for seed grants, tractor & combine subsidies, solar pumps, and micro-irrigation schemes.',
    docHint: 'Khatauni Land Record (UP Bhulekh)',
  },
  'Madhya Pradesh': {
    name: 'MP Krishi / e-Krishi Yantra Portal',
    shortLabel: 'MP Krishi',
    url: 'https://farmer.mpdage.org/',
    domain: 'farmer.mpdage.org',
    description:
      'Official Madhya Pradesh portal for farm equipment grants, pipeline, irrigation systems, and state DBT farmer welfare schemes.',
    docHint: 'Khasra / B1 Khatauni Record',
  },
  Rajasthan: {
    name: 'RajKisan Sathi Portal (Rajasthan)',
    shortLabel: 'RajKisan Sathi',
    url: 'https://rajkisan.rajasthan.gov.in/Farmer/Login',
    domain: 'rajkisan.rajasthan.gov.in',
    description:
      'Official Rajasthan integrated portal for Tarbandi wire fencing, farm pond (Diggi), sprinkler/drip irrigation, solar pumps, and implements.',
    docHint: 'Jan Aadhaar & Jamabandi Land Record',
  },
  'Tamil Nadu': {
    name: 'Tamil Nadu AGRISNET / Uzhavan',
    shortLabel: 'TN AGRISNET',
    url: 'https://www.tnagrisnet.tn.gov.in/',
    domain: 'tnagrisnet.tn.gov.in',
    description:
      'Official Tamil Nadu portal for Kalaignar All Village Agricultural Development, micro-irrigation, machinery, and Uzhavan services.',
    docHint: 'Patta / Chitta Land Extract',
  },
  'Andhra Pradesh': {
    name: 'AP Rythu Bharosa Portal',
    shortLabel: 'Rythu Bharosa',
    url: 'https://ysrrythubharosa.ap.gov.in/',
    domain: 'ysrrythubharosa.ap.gov.in',
    description:
      'Official Andhra Pradesh portal for direct farmer investment support, zero-interest crop loans, drip irrigation, and RBK subsidies.',
    docHint: 'Adangal / Webland Passbook',
  },
  Telangana: {
    name: 'Telangana Rythu Bandhu Portal',
    shortLabel: 'Rythu Bandhu',
    url: 'https://rythubandhu.telangana.gov.in/',
    domain: 'rythubandhu.telangana.gov.in',
    description:
      'Official Telangana agriculture portal for seasonal investment support, Rythu Bima insurance, and farm mechanization grants.',
    docHint: 'Dharani Pattadar Passbook',
  },
  'West Bengal': {
    name: 'Krishak Bandhu (West Bengal)',
    shortLabel: 'Krishak Bandhu',
    url: 'https://krishakbandhu.wb.gov.in/',
    domain: 'krishakbandhu.wb.gov.in',
    description:
      'Official West Bengal portal for biannual farmer financial aid, Bangla Shasya Bima, and custom hiring agricultural machinery subsidies.',
    docHint: 'Porcha / Khatian Land Record (Banglarbhumi)',
  },
  Karnataka: {
    name: 'FRUITS Karnataka Farmer Portal',
    shortLabel: 'FRUITS KA',
    url: 'https://fruits.karnataka.gov.in/OnlineUserLogin.aspx',
    domain: 'fruits.karnataka.gov.in',
    description:
      'Official Karnataka unified Farmer Registration & Unified Beneficiary Information System for Krishi Bhagya, Raitha Siri, and DBT grants.',
    docHint: 'RTC / Pahani Land Record (Bhoomi)',
  },
  Kerala: {
    name: 'KATHIR / AIMS Kerala Portal',
    shortLabel: 'KATHIR Kerala',
    url: 'https://keralaagriculture.gov.in/',
    domain: 'keralaagriculture.gov.in',
    description:
      'Official Kerala Department of Agriculture portal for Subhiksha Keralam, paddy procurement, organic farming, and spice/plantation grants.',
    docHint: 'Land Tax Receipt / Possession Certificate',
  },
  Odisha: {
    name: 'CM-KISAN / Krushak Odisha',
    shortLabel: 'Krushak Odisha',
    url: 'https://cmkisan.odisha.gov.in/',
    domain: 'cmkisan.odisha.gov.in',
    description:
      'Official Odisha farmer portal for CM-KISAN cultivation assistance, Krushak Assistance, solar pump, and agricultural machinery grants.',
    docHint: 'RoR Patta / Krushak ID (Bhulekh Odisha)',
  },
  Bihar: {
    name: 'DBT Agriculture Bihar',
    shortLabel: 'Bihar DBT',
    url: 'https://dbtagriculture.bihar.gov.in/RegFarmer.aspx',
    domain: 'dbtagriculture.bihar.gov.in',
    description:
      'Official Bihar Direct Benefit Transfer portal for diesel subsidy, farm mechanization, seed grant, and horticulture schemes.',
    docHint: 'LPC / Jamabandi Receipt & Kisan Registration ID',
  },
  Haryana: {
    name: 'Meri Fasal Mera Byora (Haryana)',
    shortLabel: 'MFMB Haryana',
    url: 'https://fasal.haryana.gov.in/farmer/farmerregistration',
    domain: 'fasal.haryana.gov.in',
    description:
      'Official Haryana portal for MSP crop procurement registration, Bhavantar Bharpai, solar pumps, and CRM machinery subsidies.',
    docHint: 'Parivar Pehchan Patra & Jamabandi',
  },
  Assam: {
    name: 'Directorate of Agriculture Assam',
    shortLabel: 'Assam Agri',
    url: 'https://diragri.assam.gov.in/',
    domain: 'diragri.assam.gov.in',
    description:
      'Official Assam agriculture portal for PM-KISAN convergence, power tiller/pump subsidies, and climate-resilient paddy support.',
    docHint: 'Land Patta / Jamabandi Certificate',
  },
  Chhattisgarh: {
    name: 'Chhattisgarh Agriculture Portal',
    shortLabel: 'CG Agri',
    url: 'https://agri.chhattisgarh.gov.in/',
    domain: 'agri.chhattisgarh.gov.in',
    description:
      'Official Chhattisgarh portal for Krishi Unnati Yojana, paddy bonus support, Saur Sujala solar pumps, and input subsidies.',
    docHint: 'B1 / P-II Land Record (Bhuiyan)',
  },
  Jharkhand: {
    name: 'Jharkhand Krishi Portal',
    shortLabel: 'Jharkhand Agri',
    url: 'https://agri.jharkhand.gov.in/',
    domain: 'agri.jharkhand.gov.in',
    description:
      'Official Jharkhand portal for Krishi Rin Mafi, Birsa Harit Gram, drip irrigation, and state agriculture subsidies.',
    docHint: 'Land Khata / Khatiyan Record',
  },
  'Himachal Pradesh': {
    name: 'HP Agriculture Portal',
    shortLabel: 'HP Agri',
    url: 'https://agri.himachalpradesh.gov.in/',
    domain: 'agri.himachalpradesh.gov.in',
    description:
      'Official Himachal Pradesh portal for Mukhyamantri Khet Sanrakshan solar fencing, polyhouse, and Prakritik Kheti schemes.',
    docHint: 'Jamabandi / Tatima Land Record',
  },
  Uttarakhand: {
    name: 'Uttarakhand Agriculture Portal',
    shortLabel: 'UK Agri',
    url: 'https://agri.uttarakhand.gov.in/',
    domain: 'agri.uttarakhand.gov.in',
    description:
      'Official Uttarakhand portal for organic farming, hill farm mechanization (up to 80% subsidy), and micro-irrigation grants.',
    docHint: 'Khatauni / Bhulekh Land Record',
  },
  Goa: {
    name: 'Goa Krishi Card Portal',
    shortLabel: 'Goa Agri',
    url: 'https://agri.goa.gov.in/',
    domain: 'agri.goa.gov.in',
    description:
      'Official Goa Directorate of Agriculture portal for Shetkari Adhar Nidhi, fencing, machinery, and horticulture support.',
    docHint: 'Krishi Card & Form I & XIV Land Extract',
  },
  'Arunachal Pradesh': {
    name: 'Arunachal Pradesh Agriculture Portal',
    shortLabel: 'AR Agri',
    url: 'https://agri.arunachalpradesh.gov.in/',
    domain: 'agri.arunachalpradesh.gov.in',
    description:
      'Official Arunachal Pradesh portal for Atma Nirbhar Krishi Yojana, organic spice cultivation, and farm mechanization.',
    docHint: 'LPC / Farmer Registration Record',
  },
  Manipur: {
    name: 'Manipur Agriculture Portal',
    shortLabel: 'Manipur Agri',
    url: 'https://agri.manipur.gov.in/',
    domain: 'agri.manipur.gov.in',
    description:
      'Official Manipur agriculture portal for MOMA organic farming, paddy input support, and irrigation subsidies.',
    docHint: 'Patta / Land Ownership Certificate',
  },
  Meghalaya: {
    name: 'Meghalaya Agriculture Portal',
    shortLabel: 'Meghalaya Agri',
    url: 'https://agri.meghalaya.gov.in/',
    domain: 'agri.meghalaya.gov.in',
    description:
      'Official Meghalaya portal for FOCUS farmer collective grants, Lakadong turmeric mission, and horticulture support.',
    docHint: 'Producer Group / Land Holding Certificate',
  },
  Mizoram: {
    name: 'Mizoram Agriculture Portal',
    shortLabel: 'Mizoram Agri',
    url: 'https://agri.mizoram.gov.in/',
    domain: 'agri.mizoram.gov.in',
    description:
      'Official Mizoram portal for Bana Kaih crop support, terrace cultivation, and horticulture mechanization.',
    docHint: 'LSC / Periodic Patta Certificate',
  },
  Nagaland: {
    name: 'Nagaland Agriculture Portal',
    shortLabel: 'Nagaland Agri',
    url: 'https://agri.nagaland.gov.in/',
    domain: 'agri.nagaland.gov.in',
    description:
      'Official Nagaland portal for organic farming certification, millet/pulse promotion, and minor irrigation schemes.',
    docHint: 'Village Council Farmer ID / Patta',
  },
  Sikkim: {
    name: 'Sikkim Organic & Agriculture Portal',
    shortLabel: 'Sikkim Agri',
    url: 'https://agri.sikkim.gov.in/',
    domain: 'agri.sikkim.gov.in',
    description:
      'Official Sikkim 100% Organic Mission portal for cardamom, buckwheat, greenhouse, and farmer incentive schemes.',
    docHint: 'Parcha Khatiyan & Organic Farmer ID',
  },
  Tripura: {
    name: 'Tripura Agriculture Portal',
    shortLabel: 'Tripura Agri',
    url: 'https://agri.tripura.gov.in/',
    domain: 'agri.tripura.gov.in',
    description:
      'Official Tripura agriculture portal for paddy seed minikits, pineapple/horticulture, and farm machinery subsidies.',
    docHint: 'Khatian Land Record',
  },
  'Jammu & Kashmir': {
    name: 'J&K HADP / Kisan Sathi Portal',
    shortLabel: 'J&K HADP',
    url: 'https://agri.jammukashmir.gov.in/',
    domain: 'agri.jammukashmir.gov.in',
    description:
      'Official Jammu & Kashmir Holistic Agriculture Development Programme (HADP) portal for orchard, saffron, dairy, and farm machinery grants.',
    docHint: 'Khasra Girdawari / Fard Intikhab',
  },
  Ladakh: {
    name: 'Ladakh Agriculture Portal',
    shortLabel: 'Ladakh Agri',
    url: 'https://agri.ladakh.gov.in/',
    domain: 'agri.ladakh.gov.in',
    description:
      'Official UT Ladakh portal for solar greenhouses, cold-desert horticulture, apricot processing, and irrigation subsidies.',
    docHint: 'Land Holding Passbook / Patwari Extract',
  },
  Delhi: {
    name: 'Delhi Agriculture Portal',
    shortLabel: 'Delhi Agri',
    url: 'https://agri.delhi.gov.in/',
    domain: 'agri.delhi.gov.in',
    description:
      'Official NCT Delhi portal for farmer crop compensation, urban/peri-urban hydroponic & vegetable grants, and input subsidies.',
    docHint: 'Khasra / Khatauni Revenue Record',
  },
  Chandigarh: {
    name: 'Chandigarh Agriculture Portal',
    shortLabel: 'Chandigarh Agri',
    url: 'https://agri.chandigarh.gov.in/',
    domain: 'agri.chandigarh.gov.in',
    description:
      'Official UT Chandigarh portal for soil testing, seed subsidies, and farmer welfare assistance.',
    docHint: 'Jamabandi Land Record',
  },
  Puducherry: {
    name: 'Puducherry Agriculture Portal',
    shortLabel: 'Puducherry Agri',
    url: 'https://agri.puducherry.gov.in/',
    domain: 'agri.puducherry.gov.in',
    description:
      'Official Puducherry portal for Kuruvai/Samba paddy cultivation incentives, drip irrigation, and input subsidies.',
    docHint: 'Patta / Chitta Extract',
  },
  'Andaman and Nicobar Islands': {
    name: 'A&N Islands Agriculture Portal',
    shortLabel: 'A&N Agri',
    url: 'https://agri.andamanandnicobarislands.gov.in/',
    domain: 'agri.andamanandnicobarislands.gov.in',
    description:
      'Official Andaman & Nicobar portal for organic coconut/spice development, island irrigation, and farm subsidies.',
    docHint: 'Land Holding Passbook',
  },
  'Dadra and Nagar Haveli and Daman and Diu': {
    name: 'DNH & DD Agriculture Portal',
    shortLabel: 'DNHDD Agri',
    url: 'https://agri.dadraandnagarhavelianddamananddiu.gov.in/',
    domain: 'agri.dadraandnagarhavelianddamananddiu.gov.in',
    description:
      'Official UT DNH & DD portal for paddy/pulse input subsidies, power tillers, and horticulture development.',
    docHint: '7/12 Land Extract',
  },
  Lakshadweep: {
    name: 'Lakshadweep Agriculture Portal',
    shortLabel: 'Lakshadweep Agri',
    url: 'https://agri.lakshadweep.gov.in/',
    domain: 'agri.lakshadweep.gov.in',
    description:
      'Official UT Lakshadweep portal for coconut rehabilitation, organic island farming, and vegetable cultivation support.',
    docHint: 'Island Land Ownership Certificate',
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
  const slug = (state || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const label = state && state !== 'All India' ? `${state} Agriculture Portal` : 'MyScheme National Portal';
  const domain = slug && state !== 'All India' ? `agri.${slug}.gov.in` : 'myscheme.gov.in';
  return {
    name: label,
    shortLabel: state && state !== 'All India' ? state : 'MyScheme',
    url: state && state !== 'All India' ? `https://${domain}/` : 'https://www.myscheme.gov.in/',
    domain,
    description:
      state && state !== 'All India'
        ? `Official ${state} government agriculture portal for direct farmer subsidies, machinery grants, and crop insurance enrollment.`
        : 'Unified national government portal for Central & State agricultural farmer schemes.',
    docHint: 'State Land Record / RoR & Aadhaar',
  };
}

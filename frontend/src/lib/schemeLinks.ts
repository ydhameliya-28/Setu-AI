/**
 * Direct Application Form links for Central and State government schemes.
 * Deep-links directly to the scheme's online registration / application form
 * rather than opening generic portal homepages.
 */

export const DIRECT_FORM_MAP: Record<string, string> = {
  // Central Schemes
  "pm-kisan": "https://pmkisan.gov.in/RegistrationFormNew.aspx",
  "pmkisan": "https://pmkisan.gov.in/RegistrationFormNew.aspx",
  "kisan samman nidhi": "https://pmkisan.gov.in/RegistrationFormNew.aspx",
  "fasal bima": "https://pmfby.gov.in/farmerRegistrationForm",
  "pmfby": "https://pmfby.gov.in/farmerRegistrationForm",
  "crop insurance": "https://pmfby.gov.in/farmerRegistrationForm",
  "kisan credit card": "https://eseva.csc.gov.in/kcc/",
  "kcc": "https://eseva.csc.gov.in/kcc/",
  "soil health card": "https://soilhealth.dac.gov.in/public-reports/farmer-corner",
  "soil health": "https://soilhealth.dac.gov.in/public-reports/farmer-corner",
  "kusum": "https://pmkusum.mnre.gov.in/landing-page/",
  "solar pump": "https://pmkusum.mnre.gov.in/landing-page/",
  "e-nam": "https://enam.gov.in/web/stakeholders_registration/farmer",
  "enam": "https://enam.gov.in/web/stakeholders_registration/farmer",
  "national agriculture market": "https://enam.gov.in/web/stakeholders_registration/farmer",
  "mechanization": "https://agrimachinery.nic.in/Farmer/Management/Index",
  "smam": "https://agrimachinery.nic.in/Farmer/Management/Index",
  "agriculture infrastructure fund": "https://agriinfra.dac.gov.in/Home/BeneficiaryRegistration",
  "aif": "https://agriinfra.dac.gov.in/Home/BeneficiaryRegistration",
  "ahidf": "https://ahidf.udyamimitra.in/",
  "matsya sampada": "https://pmmsy.dof.gov.in/",
  "pmmsy": "https://pmmsy.dof.gov.in/",
  "sinchayee": "https://pmksy.gov.in/",
  "pmksy": "https://pmksy.gov.in/",
  "paramparagat": "https://pgsindia-ncof.gov.in/",
  "pkvy": "https://pgsindia-ncof.gov.in/",

  // Gujarat State & i-Khedut Schemes
  "ikhedut": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
  "i-khedut": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
  "tractor": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
  "gujarat": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
  "khedut": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
  "drip": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
  "sprinkler": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
  "fencing": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
  "tar fencing": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
  "gau mata": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
  "jivaamrit": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
  "organic farming": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
  "pipeline": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
  "submersible": "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",

  // Other Major States
  "mahadbt": "https://mahadbt.maharashtra.gov.in/Farmer/Login/Login",
  "maharashtra": "https://mahadbt.maharashtra.gov.in/Farmer/Login/Login",
  "upagriculture": "http://upagriculture.com/Farmer_Reg.aspx",
  "uttar pradesh": "http://upagriculture.com/Farmer_Reg.aspx",
  "dbtagriculture": "https://dbtagriculture.bihar.gov.in/RegFarmer.aspx",
  "bihar": "https://dbtagriculture.bihar.gov.in/RegFarmer.aspx",
  "rajkisan": "https://rajkisan.rajasthan.gov.in/Farmer/Login",
  "rajasthan": "https://rajkisan.rajasthan.gov.in/Farmer/Login",
  "fruits": "https://fruits.karnataka.gov.in/OnlineUserLogin.aspx",
  "karnataka": "https://fruits.karnataka.gov.in/OnlineUserLogin.aspx",
  "fasal.haryana": "https://fasal.haryana.gov.in/farmer/farmerregistration",
  "haryana": "https://fasal.haryana.gov.in/farmer/farmerregistration",
  "rythu bharosa": "https://ysrrythubharosa.ap.gov.in/",
  "rythu bandhu": "https://rythubandhu.telangana.gov.in/",
  "krishak bandhu": "https://krishakbandhu.wb.gov.in/",
  "kalia": "https://kalia.odisha.gov.in/index.html",
};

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
  const st = (state || '').toLowerCase();

  // 1. Direct match on specific known schemes
  if (name.includes('pm-kisan') || name.includes('pmkisan') || name.includes('kisan samman')) {
    return "https://pmkisan.gov.in/RegistrationFormNew.aspx";
  }
  if (name.includes('fasal bima') || name.includes('pmfby') || name.includes('crop insurance')) {
    return "https://pmfby.gov.in/farmerRegistrationForm";
  }
  if (name.includes('kisan credit card') || name.includes('kcc')) {
    return "https://eseva.csc.gov.in/kcc/";
  }
  if (name.includes('soil health')) {
    return "https://soilhealth.dac.gov.in/public-reports/farmer-corner";
  }
  if (name.includes('kusum') || name.includes('solar pump')) {
    return "https://pmkusum.mnre.gov.in/landing-page/";
  }
  if (name.includes('e-nam') || name.includes('enam')) {
    return "https://enam.gov.in/web/stakeholders_registration/farmer";
  }
  if (name.includes('mechanization') || name.includes('smam') || name.includes('agrimachinery')) {
    return "https://agrimachinery.nic.in/Farmer/Management/Index";
  }

  // 2. Gujarat or i-Khedut schemes
  if (
    st === 'gujarat' ||
    link.includes('ikhedut') ||
    link.includes('gujarat') ||
    name.includes('khedut') ||
    name.includes('sahay') ||
    name.includes('gujarat')
  ) {
    return "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx";
  }

  // 3. Scan lookup table for matching keyword in name or link
  for (const [key, formUrl] of Object.entries(DIRECT_FORM_MAP)) {
    if (name.includes(key) || link.includes(key)) {
      return formUrl;
    }
  }

  // 4. Transform raw root portal link to known deep forms if provided
  if (rawLink && rawLink.trim().length > 0) {
    const clean = rawLink.trim();
    if (clean === 'https://pmkisan.gov.in' || clean === 'https://pmkisan.gov.in/') {
      return "https://pmkisan.gov.in/RegistrationFormNew.aspx";
    }
    if (clean === 'https://pmfby.gov.in' || clean === 'https://pmfby.gov.in/') {
      return "https://pmfby.gov.in/farmerRegistrationForm";
    }
    if (clean === 'https://ikhedut.gujarat.gov.in' || clean === 'https://ikhedut.gujarat.gov.in/') {
      return "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx";
    }
    return clean;
  }

  // Default fallback for Indian agricultural welfare
  return "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx";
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


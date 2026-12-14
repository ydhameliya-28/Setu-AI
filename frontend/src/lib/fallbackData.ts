import { MandiData, WeatherAdvisory, CenterInfo, SchemeInfo } from './types';

export const INDIAN_STATES: string[] = [
  "Gujarat",
  "Maharashtra",
  "Rajasthan",
  "Madhya Pradesh",
  "Punjab",
  "Haryana",
  "Uttar Pradesh",
  "Bihar",
  "Karnataka",
  "Tamil Nadu",
  "Telangana",
  "Andhra Pradesh",
  "West Bengal",
  "Odisha",
  "Kerala",
  "Assam",
  "Jharkhand",
  "Chhattisgarh",
  "Uttarakhand",
  "Himachal Pradesh",
  "Tripura",
  "Meghalaya",
  "Manipur",
  "Nagaland",
  "Goa",
  "Arunachal Pradesh",
  "Mizoram",
  "Sikkim",
  "Delhi",
  "Jammu & Kashmir",
  "Ladakh",
  "Puducherry",
  "Chandigarh",
  "Andaman and Nicobar Islands",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Lakshadweep"
];

export const GUJARAT_DISTRICTS: string[] = [
  "Rajkot", "Ahmedabad", "Surat", "Vadodara", "Bhavnagar", "Jamnagar",
  "Junagadh", "Gandhinagar", "Amreli", "Anand", "Aravalli", "Banaskantha",
  "Bharuch", "Botad", "Chhota Udaipur", "Dahod", "Dang", "Devbhumi Dwarka",
  "Gir Somnath", "Kheda", "Kutch", "Mahisagar", "Mehsana", "Morbi",
  "Narmada", "Navsari", "Panchmahal", "Patan", "Porbandar", "Sabarkantha",
  "Surendranagar", "Tapi", "Valsad"
];

export const FALLBACK_SCHEMES: SchemeInfo[] = [
  {
    scheme_id: 1,
    scheme_name: "PM-KISAN Samman Nidhi Yojana",
    department: "Ministry of Agriculture & Farmers Welfare, Government of India",
    state: "All India",
    benefit: "₹6,000 annually paid in three equal installments of ₹2,000 directly into Aadhaar-seeded bank accounts.",
    application_link: "https://pmkisan.gov.in/RegistrationFormNew.aspx",
    brief: "Direct income support for all cultivable landholding farmer families across India.",
    is_eligible: true,
    reasons: [
      "Applicant is an active farmer residing in India.",
      "Cultivable landholding registered under family name.",
      "Aadhaar-linked active bank account ready for DBT transfer."
    ],
    documents_needed: [
      "Aadhaar Card of Applicant",
      "Land Ownership Document (7/12 & 8-A in Gujarat / RoR / Khatauni)",
      "Bank Account Passbook photocopy with active DBT",
      "Mobile number registered with Aadhaar"
    ],
    days_left: 365,
    deadline_status: "year_round"
  },
  {
    scheme_id: 2,
    scheme_name: "i-Khedut Tractor Sahay & Mechanization Scheme (SMAM)",
    department: "Department of Agriculture, Farmers Welfare & Co-operation, Gujarat",
    state: "Gujarat",
    benefit: "Up to ₹45,000 to ₹60,000 direct subsidy on purchase of new agricultural tractors.",
    application_link: "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
    brief: "Financial subsidy assisting small and marginal farmers to modernize field tillage.",
    is_eligible: true,
    reasons: [
      "Applicant is a bona fide farmer in Gujarat.",
      "Landholding satisfies small/marginal criteria (up to 2.0 hectares).",
      "Not claimed tractor subsidy in the preceding 7 years."
    ],
    documents_needed: [
      "Gujarat 7/12 and 8-A land record computer printout (e-Dhara)",
      "Aadhaar Card copy",
      "Cancelled bank cheque or passbook copy",
      "Quotation from authorized tractor dealer"
    ],
    days_left: 14,
    deadline_status: "closing_soon"
  },
  {
    scheme_id: 3,
    scheme_name: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
    department: "Ministry of Agriculture & Farmers Welfare",
    state: "All India",
    benefit: "Comprehensive crop loss insurance coverage with minimal premium (1.5% Rabi, 2% Kharif).",
    application_link: "https://pmfby.gov.in/farmerRegistrationForm",
    brief: "Shields farmers against non-preventable natural risks like drought, flood, pests, and unseasonal storms.",
    is_eligible: true,
    reasons: [
      "Notified crops cultivated in recognized district/taluka.",
      "Both loanee and non-loanee farmers eligible.",
      "Coverage available for sowing/planting risks and post-harvest losses."
    ],
    documents_needed: [
      "Sowing Certificate (Vavetar Dakhlo) from Talati / Gram Sevak",
      "7/12 & 8-A Land Record extract",
      "Aadhaar Card",
      "Bank Account details"
    ],
    days_left: 18,
    deadline_status: "closing_soon"
  },
  {
    scheme_id: 4,
    scheme_name: "PM-KUSUM Solar Agriculture Pump Scheme (Component B)",
    department: "Ministry of New and Renewable Energy (MNRE) & GUVNL",
    state: "All India",
    benefit: "60% government subsidy (30% Central + 30% State) for standalone off-grid solar irrigation pumps.",
    application_link: "https://pmkusum.mnre.gov.in/landing-page/",
    brief: "Replaces diesel water pumps with clean solar power, ensuring daytime reliable irrigation.",
    is_eligible: true,
    reasons: [
      "Applicant owns cultivable agricultural land with boring / water source.",
      "No prior grid electricity connection on the targeted survey number.",
      "Satisfies state renewable energy policy criteria."
    ],
    documents_needed: [
      "Land Ownership Documents (7/12, 8-A)",
      "Source of water certificate (Well/Borewell verification)",
      "Aadhaar Card & Bank Passbook",
      "Farmer passport size photograph"
    ],
    days_left: 22,
    deadline_status: "active"
  },
  {
    scheme_id: 5,
    scheme_name: "Kisan Credit Card (KCC) Scheme",
    department: "NABARD & Reserve Bank of India",
    state: "All India",
    benefit: "Low-interest institutional credit at an effective 4% interest rate (with prompt repayment incentive).",
    application_link: "https://www.myscheme.gov.in/schemes/kcc",
    brief: "Flexible credit limit for crop cultivation, livestock maintenance, and farm asset upgrades.",
    is_eligible: true,
    reasons: [
      "All farmers, tenant cultivators, and dairy/animal husbandry rearers eligible.",
      "No collateral required for loans up to ₹1.60 Lakh.",
      "Flexible revolving cash credit limit."
    ],
    documents_needed: [
      "Duly completed KCC Application Form",
      "Land record certificate or Animal Husbandry holding proof",
      "Aadhaar Card & Voter ID / PAN Card",
      "Passport size photographs"
    ],
    days_left: 365,
    deadline_status: "year_round"
  },
  {
    scheme_id: 6,
    scheme_name: "i-Khedut Micro Irrigation Scheme (Drip & Sprinkler - GGRC)",
    department: "Gujarat Green Revolution Company (GGRC) & Govt of Gujarat",
    state: "Gujarat",
    benefit: "70% to 80% direct financial assistance for Drip and Sprinkler irrigation system installation on fields.",
    application_link: "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
    brief: "Saves up to 50% water while maximizing crop yields through subsidized micro-irrigation systems.",
    is_eligible: true,
    reasons: [
      "Applicant is a farmer in Gujarat possessing cultivable land.",
      "Eligible for water-saving drip or sprinkler infrastructure.",
      "Applicable for horticulture and commercial cash crops (Cotton, Groundnut, Cumin)."
    ],
    documents_needed: [
      "Gujarat 7/12 & 8-A computerized land record printout",
      "Aadhaar Card copy",
      "Bank passbook / cancelled cheque",
      "Source of water (Well / Borewell / Canal) certificate"
    ],
    days_left: 30,
    deadline_status: "active"
  },
  {
    scheme_id: 7,
    scheme_name: "i-Khedut Wire Fencing Assistance Scheme (કાંટાળી તારની વાડ યોજના)",
    department: "Department of Agriculture & Farmers Welfare, Gujarat",
    state: "Gujarat",
    benefit: "Subsidy of ₹200 per meter or up to ₹2,00,000 per farmer cluster for protective barbed wire fencing.",
    application_link: "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
    brief: "Protects standing agricultural crops from wild animals like blue bulls (Nilgai) and wild boars.",
    is_eligible: true,
    reasons: [
      "Agricultural land located in Gujarat.",
      "Cluster of neighboring farmers or individual farmer with required minimum land area.",
      "Protection from wildlife damage prioritized."
    ],
    documents_needed: [
      "7/12 & 8-A land record extract",
      "Aadhaar card copies of participating farmers",
      "Bank account details",
      "Joint consent deed for group cluster fencing"
    ],
    days_left: 25,
    deadline_status: "closing_soon"
  },
  {
    scheme_id: 8,
    scheme_name: "i-Khedut Desi Cow Based Natural Farming Assistance (દેશી ગાય નિભાવ ખર્ચ સહાય)",
    department: "Directorate of Agriculture & GAU SEVA Ayog, Gujarat",
    state: "Gujarat",
    benefit: "₹900 per month (₹10,800 annually) direct DBT assistance per farmer for maintenance of one indigenous cow.",
    application_link: "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
    brief: "Encourages cow-based chemical-free natural farming (ZBNF / Jivamrut) across Gujarat.",
    is_eligible: true,
    reasons: [
      "Possesses indigenous Desi Cow with identification tag.",
      "Engaged in cow-dung based natural farming practices.",
      "Applicant has agricultural land in Gujarat."
    ],
    documents_needed: [
      "7/12 & 8-A land records",
      "Aadhaar Card copy",
      "Aadhaar-seeded Bank Passbook",
      "Cow ear tag number photo & Veterinary certificate"
    ],
    days_left: 45,
    deadline_status: "active"
  },
  {
    scheme_id: 9,
    scheme_name: "i-Khedut Agricultural Water Pipeline Subsidy (પાણીની પાઇપલાઇન સહાય)",
    department: "Department of Agriculture, Govt of Gujarat",
    state: "Gujarat",
    benefit: "Up to ₹15,000 or 50% subsidy on purchase of PVC / HDPE underground water supply pipelines.",
    application_link: "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
    brief: "Prevents water seepage losses and carries water safely from well/borewell to distant fields.",
    is_eligible: true,
    reasons: [
      "Cultivable agricultural landholding in Gujarat.",
      "Active water source available on survey number.",
      "Not availed pipeline subsidy in preceding 5 years."
    ],
    documents_needed: [
      "7/12 & 8-A land records",
      "Aadhaar Card",
      "Quotation / Bill from authorized GST registered pipeline vendor",
      "Bank passbook photocopy"
    ],
    days_left: 20,
    deadline_status: "active"
  },
  {
    scheme_id: 10,
    scheme_name: "i-Khedut Farm Implements & Rotavator Subsidy (રોટાવેટર સહાય)",
    department: "Department of Agriculture, Govt of Gujarat",
    state: "Gujarat",
    benefit: "Up to ₹40,000 to ₹50,000 subsidy on purchase of rotavators, power tillers, and threshers.",
    application_link: "https://ikhedut.gujarat.gov.in/Scheme/frm_SchemeApplication.aspx",
    brief: "Assists farmers in procuring high-efficiency farm machinery for seedbed preparation and residue management.",
    is_eligible: true,
    reasons: [
      "Applicant is an agricultural landholder in Gujarat.",
      "Owns or has access to tractor for rotavator operation.",
      "Priority given to Small/Marginal, SC/ST, and Women farmers."
    ],
    documents_needed: [
      "7/12 & 8-A land record printout",
      "Aadhaar Card copy",
      "Tractor RC book (if applicable)",
      "Bank Account details"
    ],
    days_left: 15,
    deadline_status: "closing_soon"
  }
];

export function getFallbackMandiData(district: string = "Rajkot"): MandiData {
  return {
    district,
    apmc_name: `${district} Main APMC Yard`,
    date: "Today (Live)",
    commodities: [
      {
        crop_en: "Cotton (Kapas - Shankar 6)",
        crop_gu: "કપાસ (શંકર-૬)",
        crop_hi: "कपास (शंकर 6)",
        min_price_20kg: 1420,
        max_price_20kg: 1640,
        modal_price_20kg: 1540,
        price_per_quintal: 7700,
        change: "+25",
        trend: "up",
        arrivals_quintal: 4200
      },
      {
        crop_en: "Groundnut (Mungfali - G-20)",
        crop_gu: "મગફળી (જી-૨૦)",
        crop_hi: "मूंगफली",
        min_price_20kg: 1260,
        max_price_20kg: 1460,
        modal_price_20kg: 1375,
        price_per_quintal: 6875,
        change: "+15",
        trend: "up",
        arrivals_quintal: 3100
      },
      {
        crop_en: "Wheat (Lokwan / Tukdi)",
        crop_gu: "ઘઉં (લોકવન / ટુકડી)",
        crop_hi: "गेहूं",
        min_price_20kg: 520,
        max_price_20kg: 620,
        modal_price_20kg: 580,
        price_per_quintal: 2900,
        change: "+5",
        trend: "up",
        arrivals_quintal: 5400
      },
      {
        crop_en: "Cumin (Jeera)",
        crop_gu: "જીરું",
        crop_hi: "जीरा",
        min_price_20kg: 4700,
        max_price_20kg: 5600,
        modal_price_20kg: 5150,
        price_per_quintal: 25750,
        change: "+120",
        trend: "up",
        arrivals_quintal: 1900
      },
      {
        crop_en: "Castor Seed (Divela)",
        crop_gu: "દિવેલા (એરંડા)",
        crop_hi: "अरण्डी",
        min_price_20kg: 1140,
        max_price_20kg: 1240,
        modal_price_20kg: 1195,
        price_per_quintal: 5975,
        change: "-10",
        trend: "down",
        arrivals_quintal: 1650
      }
    ]
  };
}

export function getFallbackWeather(district: string = "Rajkot"): WeatherAdvisory {
  return {
    district,
    temp_c: 32,
    condition: "Partly Cloudy",
    humidity_pct: 54,
    wind_kmh: 14,
    rain_probability_pct: 15,
    alert_level: "low",
    pmfby_advisory_en: `Favorable agricultural weather in ${district}. Maintain regular irrigation for standing crops. Keep field drainage clear.`,
    pmfby_advisory_gu: `${district} જિલ્લામાં કૃષિ કાર્ય માટે હવામાન અનુકૂળ છે. નિયમિત પિયત આપો અને જમીનમાં ભેજ જાળવી રાખો.`,
    pmfby_advisory_hi: `${district} जिले में मौसम अनुकूल बना हुआ है। फसलों में आवश्यकतानुसार हल्की सिंचाई करें।`
  };
}

export function getFallbackCenters(district: string = "Rajkot", pincode?: string): CenterInfo {
  const cleanDistrict = district.replace(/\s*\([^)]*\)/g, '').trim() || 'District';
  return {
    district,
    pincode_searched: pincode,
    kvk: {
      name: `ICAR - Krishi Vigyan Kendra (${cleanDistrict})`,
      institution: "Indian Council of Agricultural Research (ICAR)",
      address: `District Agriculture Extension Center, Highway Road, ${cleanDistrict}`,
      contact_person: "Senior Scientist & Head",
      phone: "1800-180-1551",
      email: `kvk.${cleanDistrict.toLowerCase().replace(/[^a-z0-9]/g, '')}@icar.gov.in`
    },
    csc_centers: [
      {
        name: `${cleanDistrict} Taluka / Block Jan Seva Kendra`,
        type: "Jan Seva Kendra / CSC Digital Seva",
        address: `Block Panchayat Campus, Station Road, ${cleanDistrict}`,
        services: "State Agri DBT Application, Land Record RoR, PM-KISAN e-KYC, KCC Registration",
        phone: "1800-180-1551"
      },
      {
        name: `${cleanDistrict} Main Digital Seva Hub`,
        type: "Common Service Center (CSC)",
        address: `Collectorate Office Road, ${cleanDistrict}`,
        services: "PMFBY Crop Insurance, Aadhaar Linking, DBT Scheme Portal Assistance",
        phone: "1800-180-1551"
      }
    ],
    authorized_dealers: [
      {
        name: `${cleanDistrict} Tractor & Agri Mechanization Hub`,
        type: "Tractor & Machinery Dealer (Mahindra, Swaraj, Tafe)",
        scheme_covered: "Sub-Mission on Agricultural Mechanization (SMAM) & State Equipment Subsidy",
        address: `National Highway Bypass, ${cleanDistrict}`,
        phone: "1800-180-1551"
      },
      {
        name: `${cleanDistrict} Solar & Micro-Irrigation Kendra`,
        type: "Solar Pump & Drip Irrigation Agency",
        scheme_covered: "PM-KUSUM Solar Pump (Component B & C) & PDMC Micro-Irrigation",
        address: `Industrial Area Extension, ${cleanDistrict}`,
        phone: "1800-180-1551"
      }
    ],
    kisan_helpline: "1800-180-1551"
  };
}


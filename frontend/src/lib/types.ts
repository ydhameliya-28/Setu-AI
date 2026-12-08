export type Language = 
  | 'English' 
  | 'Gujarati' 
  | 'Hindi' 
  | 'Marathi' 
  | 'Punjabi' 
  | 'Bengali' 
  | 'Telugu' 
  | 'Tamil'
  | 'Kannada'
  | 'Malayalam'
  | 'Odia';

export const SUPPORTED_LANGUAGES: { value: string; label: string; nativeLabel: string }[] = [
  { value: 'English', label: 'English', nativeLabel: 'English' },
  { value: 'Gujarati', label: 'Gujarati', nativeLabel: 'ગુજરાતી' },
  { value: 'Hindi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { value: 'Marathi', label: 'Marathi', nativeLabel: 'मराठी' },
  { value: 'Punjabi', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ' },
  { value: 'Bengali', label: 'Bengali', nativeLabel: 'বাংলা' },
  { value: 'Telugu', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { value: 'Tamil', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { value: 'Kannada', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
  { value: 'Malayalam', label: 'Malayalam', nativeLabel: 'മലയാളം' },
  { value: 'Odia', label: 'Odia', nativeLabel: 'ଓଡ଼ିଆ' },
];

export interface UserProfile {
  farmer_name?: string;
  phone_number?: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  state: string;
  district?: string;
  category: 'General' | 'OBC' | 'SC' | 'ST';
  occupation: string;
  land_size_unit?: 'hectare' | 'acre' | 'bigha';
  land_size_input?: number;
  land_size: number; // In Hectares (Canonical)
  income: number;
}

export interface SchemeInfo {
  scheme_id: number;
  scheme_name: string;
  department?: string;
  state: string;
  benefit?: string;
  application_link?: string;
  brief?: string;
  is_eligible?: boolean;
  reasons?: string[];
  disqualification_reasons?: string[];
  documents_needed?: string[];
  days_left?: number;
  deadline_status?: 'active' | 'closing_soon' | 'year_round';
}

export interface EligibilityResponse {
  total_schemes_evaluated: number;
  eligible_count: number;
  ineligible_count: number;
  eligible_schemes: SchemeInfo[];
  ineligible_schemes: SchemeInfo[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  language?: string;
  primary_scheme?: string;
  retrieved_schemes?: {
    scheme_name: string;
    department?: string;
    application_link?: string;
  }[];
  timestamp: string;
}

export interface MandiCommodity {
  crop_en: string;
  crop_gu: string;
  crop_hi: string;
  min_price_20kg: number;
  max_price_20kg: number;
  modal_price_20kg: number;
  price_per_quintal: number;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  arrivals_quintal: number;
}

export interface MandiData {
  district: string;
  apmc_name: string;
  date?: string;
  arrival_date?: string;
  commodities: MandiCommodity[];
}

export interface WeatherAdvisory {
  district: string;
  temp_c: number;
  condition: string;
  humidity_pct: number;
  wind_kmh: number;
  rain_probability_pct: number;
  alert_level: 'low' | 'moderate' | 'high';
  pmfby_advisory_en: string;
  pmfby_advisory_gu: string;
  pmfby_advisory_hi: string;
}

export interface CenterInfo {
  district: string;
  pincode_searched?: string;
  kvk: {
    name: string;
    institution: string;
    address: string;
    contact_person: string;
    phone: string;
    email: string;
  } | null;
  csc_centers: {
    name: string;
    type: string;
    address: string;
    services: string;
    phone: string;
  }[];
  authorized_dealers: {
    name: string;
    type: string;
    scheme_covered: string;
    address: string;
    phone: string;
  }[];
  kisan_helpline: string;
}

export interface UserInfo {
  id: number;
  phone_number: string;
  full_name: string;
  email?: string;
  state?: string;
  district?: string;
  role?: string;
  is_active?: boolean;
}

export interface AuthTokenResponse {
  access_token: string;
  token_type: string;
  user: UserInfo;
  message: string;
}

export interface SendOtpResponse {
  success: boolean;
  phone_number: string;
  message: string;
  expires_in: number;
  otp?: string; // Returned in development mode for easy testing
  otp_token?: string;
}

export interface CaptchaResponse {
  captcha_id: string;
  question: string;
  image_svg?: string;
  expires_in: number;
  message: string;
}

export interface AlertSubscribeResponse {
  success: boolean;
  phone_number: string;
  scheme_name: string;
  message: string;
  whatsapp_sent: boolean;
  direct_whatsapp_url?: string;
  greeting_preview?: string;
}

export interface SchemeApplicationRequest {
  scheme_id?: number;
  scheme_name: string;
  farmer_name: string;
  phone_number: string;
  aadhaar_number?: string;
  state: string;
  district: string;
  taluka?: string;
  village?: string;
  land_size?: number;
  survey_number?: string;
  bank_account?: string;
  ifsc_code?: string;
  documents_submitted?: string[];
}

export interface SchemeApplicationResponse {
  success: boolean;
  application_id: string;
  scheme_name: string;
  farmer_name: string;
  submission_date: string;
  status: string;
  message: string;
  direct_whatsapp_url?: string;
}

export interface DocScanResponse {
  success: boolean;
  document_type: string;
  farmer_name?: string | null;
  land_size_ha?: number | null;
  land_size_guntha?: number | null;
  district?: string | null;
  taluka?: string | null;
  village?: string | null;
  survey_number?: string | null;
  category?: string | null;
  age?: number | null;
  gender?: string | null;
  state: string;
  confidence_score: number;
  extracted_summary: string;
}

export interface ReviewItem {
  id: number;
  reviewer_name: string;
  location?: string | null;
  rating: number;
  category: string;
  comment: string;
  created_at?: string | null;
}

export interface ReviewsListResponse {
  average_rating: number;
  total_reviews: number;
  rating_breakdown: Record<string, number>;
  items: ReviewItem[];
}

export interface ReviewCreatePayload {
  reviewer_name: string;
  location?: string;
  rating: number;
  category: string;
  comment: string;
}

export interface SoilMetrics {
  ph?: string | null;
  organic_carbon?: string | null;
  nitrogen?: string | null;
  phosphorus?: string | null;
  potassium?: string | null;
}

export interface RecommendedSchemeLink {
  scheme_name: string;
  department?: string | null;
  benefit_summary?: string | null;
  application_link?: string | null;
}

export interface CropSoilAnalysisResponse {
  success: boolean;
  analysis_mode: 'crop_leaf' | 'soil_health_card' | string;
  language: string;
  crop_or_sample_name: string;
  condition_detected: string;
  severity: 'Healthy' | 'Low' | 'Moderate' | 'High' | string;
  confidence_score: number;
  summary: string;
  action_steps: string[];
  preventive_tips: string[];
  soil_metrics?: SoilMetrics | null;
  recommended_schemes: RecommendedSchemeLink[];
  helpline_note: string;
}








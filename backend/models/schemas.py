"""
backend/models/schemas.py - Pydantic models for request validation and response serialization.
"""

import re
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, ConfigDict, field_validator


# ==========================================
# 1. Scheme Schemas
# ==========================================

class EligibilityRuleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Optional[int] = None
    scheme_id: Optional[int] = None
    age_min: Optional[int] = None
    age_max: Optional[int] = None
    land_size_max: Optional[float] = None
    income_max: Optional[float] = None
    state: Optional[str] = None
    category: Optional[str] = None
    occupation: Optional[str] = None
    gender: Optional[str] = None
    other_conditions: Optional[str] = None


class SchemeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    scheme_name: str
    department: Optional[str] = None
    description: Optional[str] = None
    benefit: Optional[str] = None
    raw_eligibility_text: Optional[str] = None
    application_link: Optional[str] = None


class SchemeDetailOut(SchemeOut):
    eligibility_rules: Optional[EligibilityRuleOut] = None


class SchemeListResponse(BaseModel):
    total: int
    items: List[SchemeDetailOut]


# ==========================================
# 2. RAG / Ask Schemas
# ==========================================

class AskRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=2,
        description="Farmer's query in English, Hindi, or Gujarati",
        examples=["How much financial assistance is given under PM KISAN?"]
    )
    language: Optional[str] = Field(
        None,
        description="Optional language override: 'English', 'Hindi', or 'Gujarati'. Auto-detected if omitted.",
        examples=["English"]
    )
    k: Optional[int] = Field(
        3,
        ge=1,
        le=10,
        description="Number of relevant scheme chunks to retrieve for grounding"
    )
    user_state: Optional[str] = Field(
        None,
        max_length=80,
        description="Optional farmer home state hint from active profile (e.g. 'Gujarat')"
    )
    user_district: Optional[str] = Field(
        None,
        max_length=80,
        description="Optional farmer home district hint from active profile (e.g. 'Bhavnagar')"
    )

    @field_validator("question")
    @classmethod
    def question_must_not_be_blank(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Question cannot be empty or solely whitespace.")
        return v.strip()


class RetrievedSchemeInfo(BaseModel):
    scheme_name: Optional[str] = None
    department: Optional[str] = None
    state: Optional[str] = None
    application_link: Optional[str] = None


class AskResponse(BaseModel):
    question: str
    answer: str
    language: str
    primary_scheme: Optional[str] = None
    retrieved_schemes: List[RetrievedSchemeInfo] = []
    sources_count: int = 0


# ==========================================
# 3. Eligibility Check Schemas
# ==========================================

class EligibilityCheckRequest(BaseModel):
    land_size: Optional[float] = Field(
        None,
        ge=0.0,
        description="Cultivable land owned in hectares (e.g., 1.5)",
        examples=[1.5]
    )
    income: Optional[float] = Field(
        None,
        ge=0.0,
        description="Annual household income in INR (e.g., 120000)",
        examples=[120000.0]
    )
    state: Optional[str] = Field(
        "Gujarat",
        description="State of residence (e.g., 'Gujarat', 'Maharashtra', 'Punjab')",
        examples=["Gujarat"]
    )
    category: Optional[str] = Field(
        "General",
        description="Social category (e.g., 'General', 'OBC', 'SC', 'ST', 'Poor')",
        examples=["General"]
    )
    age: Optional[int] = Field(
        None,
        ge=14,
        le=120,
        description="Age of the farmer in years",
        examples=[35]
    )
    occupation: Optional[str] = Field(
        "Farmer",
        description="Primary occupation (e.g., 'Farmer', 'Cattle Rearer', 'Entrepreneur', 'Unskilled Worker')",
        examples=["Farmer"]
    )
    gender: Optional[str] = Field(
        "Any",
        description="Gender (e.g., 'Male', 'Female', 'Any')",
        examples=["Male"]
    )


class CriteriaMatchDetail(BaseModel):
    criterion: str
    passed: bool
    rule_value: Optional[Any] = None
    user_value: Optional[Any] = None
    explanation: str


class SchemeMatchResult(BaseModel):
    scheme_id: int
    scheme_name: str
    department: Optional[str] = None
    state: Optional[str] = "All India"
    benefit: Optional[str] = None
    application_link: Optional[str] = None
    is_eligible: bool
    match_score: float = Field(..., description="Proportion of applicable criteria satisfied (0.0 to 1.0)")
    reasons: List[str] = Field(default_factory=list, description="List of criteria satisfied")
    disqualification_reasons: List[str] = Field(default_factory=list, description="List of criteria not met")
    criteria_details: List[CriteriaMatchDetail] = Field(default_factory=list)


class EligibilityCheckResponse(BaseModel):
    total_schemes_evaluated: int
    eligible_count: int
    ineligible_count: int
    eligible_schemes: List[SchemeMatchResult]
    ineligible_schemes: List[SchemeMatchResult]
    user_profile_summary: Dict[str, Any]


# ==========================================
# 4. User Profile Schemas
# ==========================================

class ProfileCreateRequest(BaseModel):
    phone_number: str = Field(
        ...,
        pattern=r"^\+?[0-9]{10,15}$",
        description="Farmer's phone number with optional country code (+91... or 10 digits)",
        examples=["9876543210"]
    )
    age: Optional[int] = Field(None, ge=14, le=120, examples=[38])
    land_size: Optional[float] = Field(None, ge=0.0, description="Land in hectares", examples=[1.8])
    income: Optional[float] = Field(None, ge=0.0, description="Annual income in INR", examples=[95000.0])
    state: Optional[str] = Field("Gujarat", examples=["Gujarat"])
    category: Optional[str] = Field("General", examples=["OBC"])
    occupation: Optional[str] = Field("Farmer", examples=["Farmer"])
    gender: Optional[str] = Field("Any", examples=["Male"])


class ProfileUpdateRequest(BaseModel):
    age: Optional[int] = Field(None, ge=14, le=120)
    land_size: Optional[float] = Field(None, ge=0.0)
    income: Optional[float] = Field(None, ge=0.0)
    state: Optional[str] = None
    category: Optional[str] = None
    occupation: Optional[str] = None
    gender: Optional[str] = None


class ProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: int
    phone_number: str
    created_at: Optional[datetime] = None
    age: Optional[int] = None
    land_size: Optional[float] = None
    income: Optional[float] = None
    state: Optional[str] = None
    category: Optional[str] = None
    occupation: Optional[str] = None
    gender: Optional[str] = None
    matched_schemes_count: Optional[int] = None


# ==========================================
# 5. System & Common Schemas
# ==========================================

class HealthResponse(BaseModel):
    status: str
    database: Dict[str, Any]
    vector_store: Dict[str, Any]
    llm_configured: bool
    version: str


class ErrorDetail(BaseModel):
    detail: str
    status_code: int
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ==========================================
# 6. OCR Document Scanner Schemas
# ==========================================

class DocScanResponse(BaseModel):
    success: bool = True
    document_type: str = Field(
        "gujarat_7_12",
        description="'gujarat_7_12', 'aadhaar', or 'other'"
    )
    farmer_name: Optional[str] = None
    land_size_ha: Optional[float] = None
    land_size_guntha: Optional[float] = None
    district: Optional[str] = None
    taluka: Optional[str] = None
    village: Optional[str] = None
    survey_number: Optional[str] = None
    category: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    state: str = "Gujarat"
    confidence_score: float = 0.95
    extracted_summary: str = ""
    raw_ocr_text: Optional[str] = None


class SoilMetrics(BaseModel):
    ph: Optional[str] = None
    organic_carbon: Optional[str] = None
    nitrogen: Optional[str] = None
    phosphorus: Optional[str] = None
    potassium: Optional[str] = None


class RecommendedSchemeLink(BaseModel):
    scheme_name: str
    department: Optional[str] = None
    benefit_summary: Optional[str] = None
    application_link: Optional[str] = None


class CropSoilAnalysisResponse(BaseModel):
    success: bool = True
    analysis_mode: str = Field("crop_leaf", description="'crop_leaf' or 'soil_health_card'")
    language: str = "English"
    crop_or_sample_name: str
    condition_detected: str
    severity: str = "Moderate"
    confidence_score: float = 0.90
    summary: str
    action_steps: List[str] = Field(default_factory=list)
    preventive_tips: List[str] = Field(default_factory=list)
    soil_metrics: Optional[SoilMetrics] = None
    recommended_schemes: List[RecommendedSchemeLink] = Field(default_factory=list)
    helpline_note: str = "Verify dosage with nearest KVK Agronomist or dial Kisan Helpline 1800-180-1551 (Toll-Free)."


# ==========================================
# 7. WhatsApp Webhook Schemas
# ==========================================

class WhatsAppIncomingMessage(BaseModel):
    from_number: str
    message: str
    sender_name: Optional[str] = None


class WhatsAppReplyResponse(BaseModel):
    to_number: str
    reply_text: str
    detected_intent: str = "rag_query"
    language: str = "English"


# ==========================================
# 8. Center Locator Schemas
# ==========================================

class LocatorResponse(BaseModel):
    district: str
    pincode_searched: Optional[str] = None
    kvk: Optional[Dict[str, Any]] = None
    csc_centers: List[Dict[str, Any]] = Field(default_factory=list)
    authorized_dealers: List[Dict[str, Any]] = Field(default_factory=list)
    all_districts: List[str] = Field(default_factory=list)
    kisan_helpline: str = "1800-180-1551"


# ==========================================
# 9. Mandi & Weather Schemas
# ==========================================

class MandiPricesResponse(BaseModel):
    district: Optional[str] = None
    apmc_name: str
    arrival_date: str = "Today"
    commodities: List[Dict[str, Any]] = Field(default_factory=list)
    market_status: Optional[str] = "LIVE"
    last_updated: Optional[str] = ""
    market_session: Optional[str] = "Live Trading Session"
    trading_date: Optional[str] = ""
    benchmark_source: Optional[str] = "AGMARKNET / e-NAM Live APMC Gateway"
    live_indices: Optional[Dict[str, Any]] = None
    is_live_feed: Optional[bool] = False
    data_source: Optional[str] = "AGMARKNET"


class WeatherAdvisoryResponse(BaseModel):
    district: str
    temp_c: int
    condition: str
    humidity_pct: int
    wind_kmh: int
    rain_probability_pct: int
    alert_level: str = "low"
    pmfby_advisory_en: str
    pmfby_advisory_gu: str
    pmfby_advisory_hi: str
    is_live_sensor: Optional[bool] = False
    source: Optional[str] = "Open-Meteo Live Satellite/Station"
    last_updated: Optional[str] = ""


# ==========================================
# 10. Scheme Alert Subscription Schemas
# ==========================================

class AlertSubscribeRequest(BaseModel):
    phone_number: str = Field(..., pattern=r"^\+?[0-9]{10,15}$")
    scheme_name: str
    alert_type: str = "portal_window"
    whatsapp_number: Optional[str] = None


class AlertSubscribeResponse(BaseModel):
    success: bool = True
    phone_number: str
    scheme_name: str
    message: str
    whatsapp_sent: bool = True
    direct_whatsapp_url: Optional[str] = None
    greeting_preview: Optional[str] = None


class SchemeApplicationRequest(BaseModel):
    scheme_id: Optional[int] = None
    scheme_name: str
    farmer_name: str
    phone_number: str
    aadhaar_number: Optional[str] = None
    state: str = "Gujarat"
    district: str = "Rajkot"
    taluka: Optional[str] = None
    village: Optional[str] = None
    land_size: Optional[float] = None
    survey_number: Optional[str] = None
    bank_account: Optional[str] = None
    ifsc_code: Optional[str] = None
    documents_submitted: Optional[List[str]] = None


class SchemeApplicationResponse(BaseModel):
    success: bool = True
    application_id: str
    scheme_name: str
    farmer_name: str
    submission_date: str
    status: str = "Submitted"
    message: str
    direct_whatsapp_url: Optional[str] = None


# ==========================================
# 11. Authentication Schemas
# ==========================================

class CaptchaResponse(BaseModel):
    captcha_id: str = Field(..., description="Signed cryptographic token containing expiration and salted hash")
    question: str = Field(..., description="Human challenge text (e.g. '12 + 7 = ?')")
    image_svg: Optional[str] = Field(None, description="Distorted SVG visual challenge for anti-bot detection")
    expires_in: int = Field(180, description="Token validity in seconds (3 minutes)")
    message: str = "Solve the security challenge to verify you are a genuine human."


class UserRegisterRequest(BaseModel):
    phone_number: str = Field(
        ...,
        pattern=r"^\+?[0-9]{10,15}$",
        description="Farmer's 10-digit mobile number",
        examples=["9876543210"]
    )
    full_name: str = Field(..., min_length=2, max_length=150, examples=["Rameshbhai Patel"])
    email: Optional[str] = Field(None, description="Optional farmer email address for OTP and scheme updates")
    password: Optional[str] = Field(None, min_length=4, max_length=128, description="Farmer PIN or password")
    state: Optional[str] = Field("Gujarat", examples=["Gujarat"])
    district: Optional[str] = Field("Rajkot", examples=["Rajkot"])
    otp_code: Optional[str] = Field(
        None,
        min_length=4,
        max_length=8,
        description="4-digit verification OTP sent to mobile number to prevent dummy accounts",
        examples=["1234"]
    )
    captcha_id: Optional[str] = Field(None, description="Cryptographic CAPTCHA token")
    captcha_solution: Optional[str] = Field(None, description="User's answer to the security challenge")
    bot_trap: Optional[str] = Field(None, description="Hidden honeypot field. Must remain empty.")


class UserLoginRequest(BaseModel):
    phone_number: str = Field(..., pattern=r"^\+?[0-9]{10,15}$", examples=["9876543210"])
    password: str = Field(..., min_length=4, examples=["1234"])
    bot_trap: Optional[str] = Field(None, description="Hidden honeypot field. Must remain empty.")


class SendOtpRequest(BaseModel):
    phone_number: str = Field(..., pattern=r"^\+?[0-9]{10,15}$", examples=["9876543210"])
    email: Optional[str] = Field(None, description="Optional email address to also receive OTP")
    captcha_id: Optional[str] = Field(None, description="Optional CAPTCHA token to verify human before OTP dispatch")
    captcha_solution: Optional[str] = Field(None, description="User's answer to the security challenge")
    bot_trap: Optional[str] = Field(None, description="Hidden honeypot field. Must remain empty.")


class VerifyOtpRequest(BaseModel):
    phone_number: str = Field(..., pattern=r"^\+?[0-9]{10,15}$", examples=["9876543210"])
    otp_code: str = Field(..., min_length=4, max_length=8, examples=["123456"])
    full_name: Optional[str] = None
    state: Optional[str] = "Gujarat"
    district: Optional[str] = "Rajkot"
    bot_trap: Optional[str] = Field(None, description="Hidden honeypot field. Must remain empty.")


class GoogleAuthRequest(BaseModel):
    email: str = Field(..., description="Google Account email", examples=["khedut.patel@gmail.com"])
    full_name: Optional[str] = Field("Google Farmer", description="User's full name from Google")
    google_id: Optional[str] = Field(None, description="Google OAuth subject ID")
    avatar_url: Optional[str] = None
    state: Optional[str] = "Gujarat"
    district: Optional[str] = "Rajkot"


class EmailLoginRequest(BaseModel):
    email: str = Field(..., description="Farmer email address", examples=["khedut.patel@gmail.com"])
    password: Optional[str] = Field(None, description="Password or PIN")
    otp_code: Optional[str] = Field(None, description="4-digit verification code")
    full_name: Optional[str] = None
    state: Optional[str] = "Gujarat"
    district: Optional[str] = "Rajkot"


class SendEmailOtpRequest(BaseModel):
    email: str = Field(..., description="Farmer email address to receive 4-digit OTP", examples=["khedut.patel@gmail.com"])
    farmer_name: Optional[str] = "Farmer"


class UserInfo(BaseModel):
    id: int
    phone_number: str
    full_name: Optional[str] = None
    email: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    role: str = "farmer"
    is_active: bool = True
    created_at: Optional[datetime] = None


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserInfo
    message: str = "Authentication successful"


class UserMeResponse(BaseModel):
    user: UserInfo
    profile: Optional[Dict[str, Any]] = None


# ==========================================
# 7. User Reviews & Feedback Schemas
# ==========================================

ALLOWED_REVIEW_CATEGORIES = (
    "Overall Platform",
    "Eligibility Engine",
    "Kisan AI Assistant",
    "Mandi & Weather",
    "CSC Locator",
    "Document Scanner",
)

_URL_SPAM_PATTERN = re.compile(r"(https?://|www\.)", re.IGNORECASE)
_HTML_TAG_PATTERN = re.compile(r"[<>]")


class ReviewCreateRequest(BaseModel):
    reviewer_name: str = Field(..., min_length=2, max_length=80, examples=["Rameshbhai Patel"])
    location: Optional[str] = Field(None, max_length=80, examples=["Rajkot, Gujarat"])
    rating: int = Field(..., ge=1, le=5, examples=[5])
    category: str = Field("Overall Platform", max_length=50, examples=["Eligibility Engine"])
    comment: str = Field(
        ...,
        min_length=10,
        max_length=600,
        examples=["Very helpful tool for checking Gujarat tractor and drip irrigation subsidies."],
    )

    @field_validator("reviewer_name", "location", "comment")
    @classmethod
    def sanitize_text_fields(cls, value: Optional[str], info):
        if value is None:
            return None
        cleaned = " ".join(value.split())
        if _HTML_TAG_PATTERN.search(cleaned):
            raise ValueError(f"{info.field_name} cannot contain HTML or angle brackets")
        if _URL_SPAM_PATTERN.search(cleaned):
            raise ValueError(f"{info.field_name} cannot contain external website links")
        if info.field_name == "reviewer_name" and len(cleaned) < 2:
            raise ValueError("reviewer_name must be at least 2 characters")
        if info.field_name == "comment" and len(cleaned) < 10:
            raise ValueError("comment must be at least 10 characters")
        if info.field_name == "location" and not cleaned:
            return None
        return cleaned

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        cleaned = " ".join((value or "").split())
        for allowed in ALLOWED_REVIEW_CATEGORIES:
            if cleaned.lower() == allowed.lower():
                return allowed
        raise ValueError(
            f"category must be one of: {', '.join(ALLOWED_REVIEW_CATEGORIES)}"
        )


class ReviewItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    reviewer_name: str
    location: Optional[str] = None
    rating: int
    category: str
    comment: str
    created_at: Optional[datetime] = None


class ReviewsListResponse(BaseModel):
    average_rating: float
    total_reviews: int
    rating_breakdown: Dict[str, int]
    items: List[ReviewItemOut]

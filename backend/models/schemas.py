"""
backend/models/schemas.py - Pydantic models for request validation and response serialization.
"""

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

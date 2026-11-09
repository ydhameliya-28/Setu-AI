"""
backend/routers/eligibility.py - Rule-based eligibility checking endpoint (/eligibility-check).
"""

from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.services.eligibility_service import EligibilityService
from backend.models.schemas import EligibilityCheckRequest, EligibilityCheckResponse

router = APIRouter(tags=["Eligibility"])


@router.post(
    "/eligibility-check",
    response_model=EligibilityCheckResponse,
    status_code=status.HTTP_200_OK,
    summary="Check scheme eligibility against farmer profile",
    description=(
        "Evaluates a farmer profile (land size, income, state, category, age, occupation, gender) "
        "against structured rules in PostgreSQL and returns all matching schemes with detailed reasons."
    )
)
@router.post("/eligibility/check", response_model=EligibilityCheckResponse, include_in_schema=False)
@router.post("/eligibility", response_model=EligibilityCheckResponse, include_in_schema=False)
def check_eligibility(
    payload: EligibilityCheckRequest,
    db: Session = Depends(get_db)
):
    return EligibilityService.check_eligibility(profile=payload, db=db)


@router.get(
    "/eligibility-check",
    response_model=EligibilityCheckResponse,
    status_code=status.HTTP_200_OK,
    summary="Check eligibility via GET (convenience endpoint)",
    description="Allows testing /eligibility-check directly via URL parameters."
)
def check_eligibility_get(
    land_size: Optional[float] = Query(None, ge=0.0, description="Land in hectares"),
    income: Optional[float] = Query(None, ge=0.0, description="Annual income in INR"),
    state: Optional[str] = Query("Gujarat", description="State of residence"),
    category: Optional[str] = Query("General", description="Social category (General, OBC, SC, ST)"),
    age: Optional[int] = Query(None, ge=14, le=120, description="Age in years"),
    occupation: Optional[str] = Query("Farmer", description="Occupation (Farmer, Cattle Rearer, etc.)"),
    gender: Optional[str] = Query("Any", description="Gender (Male, Female, Any)"),
    db: Session = Depends(get_db)
):
    payload = EligibilityCheckRequest(
        land_size=land_size,
        income=income,
        state=state,
        category=category,
        age=age,
        occupation=occupation,
        gender=gender
    )
    return EligibilityService.check_eligibility(profile=payload, db=db)

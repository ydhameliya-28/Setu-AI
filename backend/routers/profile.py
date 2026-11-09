"""
backend/routers/profile.py - Endpoints for managing farmer profiles in PostgreSQL.
"""

from typing import Optional
from fastapi import APIRouter, Depends, Query, Path, Body, status
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.services.profile_service import ProfileService
from backend.models.schemas import (
    ProfileCreateRequest,
    ProfileUpdateRequest,
    ProfileResponse,
    EligibilityCheckResponse
)

router = APIRouter(prefix="/profile", tags=["Farmer Profile"])


@router.post(
    "",
    response_model=ProfileResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create or update farmer profile",
    description="Registers or updates a farmer profile in PostgreSQL using their phone number as unique identifier."
)
def create_or_update_profile(
    payload: ProfileCreateRequest,
    db: Session = Depends(get_db)
):
    return ProfileService.create_or_update_profile(db=db, data=payload)


@router.get(
    "/{phone_number}",
    response_model=ProfileResponse,
    summary="Get farmer profile by phone number",
    description="Fetches the saved farmer profile and real-time eligible scheme count from PostgreSQL."
)
def get_profile_by_path(
    phone_number: str = Path(..., description="Farmer's registered phone number"),
    db: Session = Depends(get_db)
):
    return ProfileService.get_profile_by_phone(db=db, phone_number=phone_number)


@router.put(
    "/{phone_number}",
    response_model=ProfileResponse,
    summary="Update farmer profile by phone number",
    description="Updates specific attributes of an existing farmer profile in PostgreSQL."
)
def update_profile(
    phone_number: str = Path(..., description="Farmer's registered phone number"),
    payload: ProfileUpdateRequest = Body(...),
    db: Session = Depends(get_db)
):
    return ProfileService.update_profile_by_phone(
        db=db,
        phone_number=phone_number,
        data=payload
    )


@router.get(
    "/{phone_number}/eligible-schemes",
    response_model=EligibilityCheckResponse,
    summary="Get tailored schemes for saved profile",
    description="Automatically runs eligibility checks against the user's saved profile in PostgreSQL."
)
def get_profile_eligible_schemes(
    phone_number: str = Path(..., description="Farmer's registered phone number"),
    db: Session = Depends(get_db)
):
    return ProfileService.get_profile_eligible_schemes(db=db, phone_number=phone_number)

"""
backend/services/profile_service.py - Manages user and user profile persistence in PostgreSQL.
"""

from typing import Optional
from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException, status
from backend.models.db_models import User, UserProfile
from backend.models.schemas import (
    ProfileCreateRequest,
    ProfileUpdateRequest,
    ProfileResponse,
    EligibilityCheckRequest,
    EligibilityCheckResponse
)
from backend.services.eligibility_service import EligibilityService


class ProfileService:
    @staticmethod
    def _compute_matched_schemes_count(db: Session, profile: Optional[UserProfile]) -> int:
        """
        Calculates how many schemes the user currently qualifies for based on their profile.
        """
        if not profile:
            return 0
        req = EligibilityCheckRequest(
            land_size=profile.land_size,
            income=profile.income,
            state=profile.state or "Gujarat",
            category=profile.category or "General",
            age=profile.age,
            occupation=profile.occupation or "Farmer",
            gender=profile.gender or "Any"
        )
        res = EligibilityService.check_eligibility(req, db)
        return res.eligible_count

    @staticmethod
    def create_or_update_profile(db: Session, data: ProfileCreateRequest) -> ProfileResponse:
        """
        Creates or updates a farmer profile in PostgreSQL.
        Upsert pattern based on unique phone_number.
        """
        clean_phone = data.phone_number.strip()

        # Find or create user
        user = db.query(User).options(joinedload(User.profile)).filter(User.phone_number == clean_phone).first()
        if not user:
            user = User(phone_number=clean_phone)
            db.add(user)
            db.flush()  # Generates user.id

        # Find or create user profile
        profile = user.profile
        if not profile:
            profile = UserProfile(user_id=user.id)
            db.add(profile)

        # Update profile attributes
        profile.age = data.age
        profile.land_size = data.land_size
        profile.income = data.income
        profile.state = data.state
        profile.category = data.category
        profile.occupation = data.occupation
        profile.gender = data.gender

        db.commit()
        db.refresh(user)
        db.refresh(profile)

        matched_count = ProfileService._compute_matched_schemes_count(db, profile)

        return ProfileResponse(
            user_id=user.id,
            phone_number=user.phone_number,
            created_at=user.created_at,
            age=profile.age,
            land_size=profile.land_size,
            income=profile.income,
            state=profile.state,
            category=profile.category,
            occupation=profile.occupation,
            gender=profile.gender,
            matched_schemes_count=matched_count
        )

    @staticmethod
    def get_profile_by_phone(db: Session, phone_number: str) -> ProfileResponse:
        """
        Retrieves user and profile by phone number. Raises 404 if not found.
        """
        clean_phone = phone_number.strip()
        user = db.query(User).options(joinedload(User.profile)).filter(User.phone_number == clean_phone).first()

        if not user or not user.profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Profile for phone number '{phone_number}' not found."
            )

        profile = user.profile
        matched_count = ProfileService._compute_matched_schemes_count(db, profile)

        return ProfileResponse(
            user_id=user.id,
            phone_number=user.phone_number,
            created_at=user.created_at,
            age=profile.age,
            land_size=profile.land_size,
            income=profile.income,
            state=profile.state,
            category=profile.category,
            occupation=profile.occupation,
            gender=profile.gender,
            matched_schemes_count=matched_count
        )

    @staticmethod
    def update_profile_by_phone(
        db: Session,
        phone_number: str,
        data: ProfileUpdateRequest
    ) -> ProfileResponse:
        """
        Updates an existing profile by phone number. Raises 404 if user not found.
        """
        clean_phone = phone_number.strip()
        user = db.query(User).options(joinedload(User.profile)).filter(User.phone_number == clean_phone).first()

        if not user or not user.profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Profile for phone number '{phone_number}' not found."
            )

        profile = user.profile
        update_data = data.model_dump(exclude_unset=True)

        for key, value in update_data.items():
            setattr(profile, key, value)

        db.commit()
        db.refresh(user)
        db.refresh(profile)

        matched_count = ProfileService._compute_matched_schemes_count(db, profile)

        return ProfileResponse(
            user_id=user.id,
            phone_number=user.phone_number,
            created_at=user.created_at,
            age=profile.age,
            land_size=profile.land_size,
            income=profile.income,
            state=profile.state,
            category=profile.category,
            occupation=profile.occupation,
            gender=profile.gender,
            matched_schemes_count=matched_count
        )

    @staticmethod
    def get_profile_eligible_schemes(
        db: Session,
        phone_number: str
    ) -> EligibilityCheckResponse:
        """
        Fetches personalized eligible schemes tailored to the saved profile.
        """
        clean_phone = phone_number.strip()
        user = db.query(User).options(joinedload(User.profile)).filter(User.phone_number == clean_phone).first()

        if not user or not user.profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Profile for phone number '{phone_number}' not found."
            )

        profile = user.profile
        req = EligibilityCheckRequest(
            land_size=profile.land_size,
            income=profile.income,
            state=profile.state or "Gujarat",
            category=profile.category or "General",
            age=profile.age,
            occupation=profile.occupation or "Farmer",
            gender=profile.gender or "Any"
        )
        return EligibilityService.check_eligibility(req, db)

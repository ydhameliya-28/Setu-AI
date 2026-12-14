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
from backend.auth import clean_phone_number
from backend.services.eligibility_service import EligibilityService


class ProfileService:
    @staticmethod
    def _build_eligibility_request(profile: UserProfile) -> EligibilityCheckRequest:
        """Builds an eligibility check request from a stored UserProfile."""
        return EligibilityCheckRequest(
            land_size=profile.land_size,
            income=profile.income,
            state=profile.state or "Gujarat",
            category=profile.category or "General",
            age=profile.age,
            occupation=profile.occupation or "Farmer",
            gender=profile.gender or "Any",
        )

    @staticmethod
    def _compute_matched_schemes_count(db: Session, profile: Optional[UserProfile]) -> int:
        """
        Calculates how many schemes the user currently qualifies for based on their profile.
        """
        if not profile:
            return 0
        res = EligibilityService.check_eligibility(
            ProfileService._build_eligibility_request(profile),
            db,
        )
        return res.eligible_count

    @staticmethod
    def _phone_candidates(phone_number: str) -> list[str]:
        raw = phone_number.strip().replace(" ", "").replace("-", "")
        canonical = clean_phone_number(raw)
        candidates = [c for c in dict.fromkeys([raw, canonical, f"+91{canonical}" if canonical else ""]) if c]
        return candidates

    @staticmethod
    def _get_user_with_profile_or_404(db: Session, phone_number: str) -> User:
        """Fetches a user with an existing profile by phone number or raises 404."""
        candidates = ProfileService._phone_candidates(phone_number)
        user = (
            db.query(User)
            .options(joinedload(User.profile))
            .filter(User.phone_number.in_(candidates))
            .first()
        )
        if not user or not user.profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Profile for phone number '{phone_number}' not found.",
            )
        return user

    @staticmethod
    def _to_profile_response(db: Session, user: User, profile: UserProfile) -> ProfileResponse:
        """Serializes user + profile ORM rows into ProfileResponse with matched count."""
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
            matched_schemes_count=ProfileService._compute_matched_schemes_count(db, profile),
        )

    @staticmethod
    def create_or_update_profile(db: Session, data: ProfileCreateRequest) -> ProfileResponse:
        """
        Creates or updates a farmer profile in PostgreSQL.
        Upsert pattern based on unique phone_number.
        """
        clean_phone = data.phone_number.strip()
        candidates = ProfileService._phone_candidates(clean_phone)

        user = (
            db.query(User)
            .options(joinedload(User.profile))
            .filter(User.phone_number.in_(candidates))
            .first()
        )
        if not user:
            user = User(phone_number=clean_phone)
            db.add(user)
            db.flush()

        profile = user.profile
        if not profile:
            profile = UserProfile(user_id=user.id)
            db.add(profile)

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
        return ProfileService._to_profile_response(db, user, profile)

    @staticmethod
    def get_profile_by_phone(db: Session, phone_number: str) -> ProfileResponse:
        """
        Retrieves user and profile by phone number. Raises 404 if not found.
        """
        user = ProfileService._get_user_with_profile_or_404(db, phone_number)
        return ProfileService._to_profile_response(db, user, user.profile)

    @staticmethod
    def update_profile_by_phone(
        db: Session,
        phone_number: str,
        data: ProfileUpdateRequest
    ) -> ProfileResponse:
        """
        Updates an existing profile by phone number. Raises 404 if user not found.
        """
        user = ProfileService._get_user_with_profile_or_404(db, phone_number)
        profile = user.profile
        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(profile, key, value)

        db.commit()
        db.refresh(user)
        db.refresh(profile)
        return ProfileService._to_profile_response(db, user, profile)

    @staticmethod
    def get_profile_eligible_schemes(
        db: Session,
        phone_number: str
    ) -> EligibilityCheckResponse:
        """
        Fetches personalized eligible schemes tailored to the saved profile.
        """
        user = ProfileService._get_user_with_profile_or_404(db, phone_number)
        return EligibilityService.check_eligibility(
            ProfileService._build_eligibility_request(user.profile),
            db,
        )

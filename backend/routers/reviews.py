"""
backend/routers/reviews.py - User review submission, validation, and listing endpoints.
"""

import logging
import threading
from typing import Dict

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, func
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models.db_models import UserReview
from backend.models.schemas import (
    ReviewCreateRequest,
    ReviewItemOut,
    ReviewsListResponse,
)

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/reviews",
    tags=["User Reviews"],
)

_table_lock = threading.Lock()
_ensured_bind_urls: set[str] = set()


def _ensure_reviews_table(db: Session) -> None:
    """Create the user_reviews table lazily once per database engine."""
    bind = db.get_bind()
    bind_key = str(getattr(bind, "url", id(bind)))
    if bind_key in _ensured_bind_urls:
        return
    with _table_lock:
        if bind_key in _ensured_bind_urls:
            return
        UserReview.__table__.create(bind=bind, checkfirst=True)
        _ensured_bind_urls.add(bind_key)


@router.get(
    "",
    response_model=ReviewsListResponse,
    summary="List User Reviews & Rating Summary",
    description="Returns aggregate star ratings, breakdown counts, and recent verified user reviews.",
)
def list_reviews(
    limit: int = Query(12, ge=1, le=50, description="Maximum number of recent reviews to return"),
    db: Session = Depends(get_db),
):
    try:
        _ensure_reviews_table(db)

        grouped = (
            db.query(UserReview.rating, func.count(UserReview.id))
            .group_by(UserReview.rating)
            .all()
        )
        breakdown: Dict[str, int] = {"5": 0, "4": 0, "3": 0, "2": 0, "1": 0}
        total_reviews = 0
        weighted_sum = 0
        for rating_val, count in grouped:
            if rating_val is None or count is None:
                continue
            key = str(int(rating_val))
            if key in breakdown:
                breakdown[key] = int(count)
            total_reviews += int(count)
            weighted_sum += int(rating_val) * int(count)

        average_rating = round(weighted_sum / total_reviews, 1) if total_reviews > 0 else 0.0

        recent = (
            db.query(UserReview)
            .order_by(desc(UserReview.created_at), desc(UserReview.id))
            .limit(limit)
            .all()
        )

        return ReviewsListResponse(
            average_rating=average_rating,
            total_reviews=total_reviews,
            rating_breakdown=breakdown,
            items=[ReviewItemOut.model_validate(item) for item in recent],
        )
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Failed to fetch user reviews: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load user reviews right now.",
        )


@router.post(
    "",
    response_model=ReviewItemOut,
    status_code=status.HTTP_201_CREATED,
    summary="Submit a User Review",
    description="Validates and persists a farmer/user rating and comment.",
)
def create_review(
    payload: ReviewCreateRequest,
    db: Session = Depends(get_db),
):
    try:
        _ensure_reviews_table(db)
        review = UserReview(
            reviewer_name=payload.reviewer_name,
            location=payload.location,
            rating=payload.rating,
            category=payload.category,
            comment=payload.comment,
        )
        db.add(review)
        db.commit()
        db.refresh(review)
        return ReviewItemOut.model_validate(review)
    except HTTPException:
        raise
    except Exception as exc:
        db.rollback()
        logger.error("Failed to save user review: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to submit review at this time.",
        )

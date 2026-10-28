"""
backend/services/scheme_service.py - Database operations for retrieving schemes and rules.
"""

from typing import List, Optional, Tuple
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_, and_
from fastapi import HTTPException, status
from backend.models.db_models import Scheme, EligibilityRule
from backend.models.schemas import SchemeDetailOut, SchemeListResponse


class SchemeService:
    @staticmethod
    def get_schemes(
        db: Session,
        state: Optional[str] = None,
        department: Optional[str] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> Tuple[int, List[Scheme]]:
        """
        Retrieves schemes from PostgreSQL with optional filtering and pagination.
        Eagerly loads eligibility_rules for efficient single-query execution.
        """
        query = db.query(Scheme).options(joinedload(Scheme.eligibility_rules))

        # Filter by department
        if department and department.strip():
            query = query.filter(Scheme.department.ilike(f"%{department.strip()}%"))

        # Filter by text search across scheme_name, description, benefit
        if search and search.strip():
            term = f"%{search.strip()}%"
            query = query.filter(
                or_(
                    Scheme.scheme_name.ilike(term),
                    Scheme.description.ilike(term),
                    Scheme.benefit.ilike(term)
                )
            )

        # Filter by state (matches scheme if rule.state is 'All India' or matches target state)
        if state and state.strip():
            st = state.strip()
            query = query.outerjoin(Scheme.eligibility_rules).filter(
                or_(
                    EligibilityRule.state.ilike("%All India%"),
                    EligibilityRule.state.ilike(f"%{st}%"),
                    EligibilityRule.state.is_(None)
                )
            )

        total = query.count()
        schemes = query.offset(skip).limit(limit).all()
        return total, schemes

    @staticmethod
    def get_scheme_by_id(db: Session, scheme_id: int) -> Scheme:
        """
        Fetches a single scheme by its ID or raises 404.
        """
        scheme = db.query(Scheme).options(
            joinedload(Scheme.eligibility_rules)
        ).filter(Scheme.id == scheme_id).first()

        if not scheme:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Scheme with ID {scheme_id} was not found."
            )
        return scheme

"""
backend/services/scheme_service.py - Database operations for retrieving and seeding schemes and rules.
"""

import os
import sys
import json
import time
import logging
import threading
from typing import List, Optional, Tuple
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_, func, text
from fastapi import HTTPException, status
from backend.models.db_models import Scheme, EligibilityRule

logger = logging.getLogger("setu_ai.scheme_service")
_SEED_LOCK = threading.Lock()


class SchemeService:
    _seeded_confirmed: bool = False
    _all_schemes_cache: Optional[Tuple[float, str, int, List[Scheme]]] = None
    _CACHE_TTL_SEC: float = 300.0

    @classmethod
    def ensure_schemes_seeded(cls, db: Session) -> int:
        """
        Seeds the `schemes` and `eligibility_rules` tables from backend/data/structured/*.json
        if the database currently has 0 schemes (e.g. freshly provisioned Neon database on Vercel).
        """
        if cls._seeded_confirmed:
            return 0

        with _SEED_LOCK:
            if cls._seeded_confirmed:
                return 0
            try:
                is_pg = bool(db.bind and db.bind.dialect.name == "postgresql")
                if is_pg:
                    db.execute(text("SELECT pg_advisory_xact_lock(929001)"))

                existing_count = db.query(func.count(Scheme.id)).scalar() or 0
                if existing_count > 929:
                    # Clean up duplicate rows caused by pre-lock cold-start race
                    keep_ids_subq = db.query(func.min(Scheme.id)).group_by(Scheme.scheme_name)
                    dup_ids = [r[0] for r in db.query(Scheme.id).filter(~Scheme.id.in_(keep_ids_subq)).all()]
                    if dup_ids:
                        db.query(EligibilityRule).filter(EligibilityRule.scheme_id.in_(dup_ids)).delete(synchronize_session=False)
                        db.query(Scheme).filter(Scheme.id.in_(dup_ids)).delete(synchronize_session=False)
                        db.commit()
                        logger.info(f"Removed {len(dup_ids)} duplicate scheme rows from database.")
                    cls._seeded_confirmed = True
                    return 0

                if existing_count > 0:
                    cls._seeded_confirmed = True
                    return 0

                structured_dir = os.path.abspath(
                    os.path.join(os.path.dirname(__file__), "..", "data", "structured")
                )
                if not os.path.exists(structured_dir):
                    return 0

                scheme_files = sorted(
                    (f for f in os.listdir(structured_dir) if f.startswith("scheme_") and f.endswith(".json")),
                    key=lambda x: int("".join(filter(str.isdigit, x)) or "0"),
                )
                if not scheme_files:
                    return 0

                new_schemes: List[Scheme] = []
                for filename in scheme_files:
                    filepath = os.path.join(structured_dir, filename)
                    with open(filepath, "r", encoding="utf-8") as f:
                        item = json.load(f)
                    rules = item.get("eligibility_rules") or {}
                    rule_obj = EligibilityRule(
                        age_min=rules.get("age_min"),
                        age_max=rules.get("age_max"),
                        land_size_max=rules.get("land_size_max"),
                        income_max=rules.get("income_max"),
                        state=(rules.get("state") or "All India")[:100],
                        category=(rules.get("category") or "Any")[:100],
                        occupation=(rules.get("occupation") or "Farmer")[:100],
                        gender=(rules.get("gender") or "Any")[:50],
                        other_conditions=rules.get("other_conditions", ""),
                    )
                    new_schemes.append(
                        Scheme(
                            scheme_name=(item.get("scheme_name") or "Agricultural Scheme")[:255],
                            department=(item.get("department") or "Agriculture Department")[:255],
                            description=item.get("description", ""),
                            benefit=item.get("benefit", ""),
                            raw_eligibility_text=item.get("raw_eligibility_text", ""),
                            application_link=(item.get("application_link") or "")[:255],
                            eligibility_rules=rule_obj,
                        )
                    )

                db.add_all(new_schemes)
                db.commit()
                cls._seeded_confirmed = True
                logger.info(f"Seeded {len(new_schemes)} agricultural schemes into database.")
                return len(new_schemes)
            except Exception as exc:
                db.rollback()
                logger.warning(f"Scheme auto-seeding notice: {exc}")
                return 0

    @classmethod
    def get_schemes(
        cls,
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
        cls.ensure_schemes_seeded(db)

        is_testing = bool(os.getenv("TESTING") or any("pytest" in str(arg).lower() for arg in sys.argv))
        is_unfiltered_full = (
            not is_testing
            and not (department and department.strip())
            and not (search and search.strip())
            and not (state and state.strip())
            and skip == 0
            and limit >= 929
        )
        bind_key = str(getattr(db.get_bind(), "url", ""))
        now = time.time()
        if is_unfiltered_full and cls._all_schemes_cache is not None:
            ts, cached_bind, cached_total, cached_items = cls._all_schemes_cache
            if cached_bind == bind_key and (now - ts) < cls._CACHE_TTL_SEC:
                return cached_total, cached_items[:limit]

        query = db.query(Scheme).options(joinedload(Scheme.eligibility_rules))

        if department and department.strip():
            query = query.filter(Scheme.department.ilike(f"%{department.strip()}%"))

        if search and search.strip():
            term = f"%{search.strip()}%"
            query = query.filter(
                or_(
                    Scheme.scheme_name.ilike(term),
                    Scheme.description.ilike(term),
                    Scheme.benefit.ilike(term)
                )
            )

        if state and state.strip():
            st = state.strip()
            query = query.outerjoin(Scheme.eligibility_rules).filter(
                or_(
                    EligibilityRule.state.ilike("%All India%"),
                    EligibilityRule.state.ilike(f"%{st}%"),
                    EligibilityRule.state.is_(None)
                )
            )

        schemes = query.offset(skip).limit(limit).all()
        if skip == 0 and len(schemes) < limit:
            total = len(schemes)
        else:
            total = query.count()

        if is_unfiltered_full and schemes:
            for s in schemes:
                if getattr(s, "eligibility_rules", None) is not None:
                    db.expunge(s.eligibility_rules)
                db.expunge(s)
            cls._all_schemes_cache = (now, bind_key, total, schemes)

        return total, schemes

    @staticmethod
    def get_scheme_by_id(db: Session, scheme_id: int) -> Scheme:
        """
        Fetches a single scheme by its ID or raises 404.
        """
        SchemeService.ensure_schemes_seeded(db)
        scheme = db.query(Scheme).options(
            joinedload(Scheme.eligibility_rules)
        ).filter(Scheme.id == scheme_id).first()

        if not scheme:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Scheme with ID {scheme_id} was not found."
            )
        return scheme

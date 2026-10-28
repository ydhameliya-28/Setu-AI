"""
backend/routers/schemes.py - Endpoints for exploring agricultural schemes from PostgreSQL.
"""

from typing import Optional
from fastapi import APIRouter, Depends, Query, Path, status
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.services.scheme_service import SchemeService
from backend.models.schemas import SchemeListResponse, SchemeDetailOut

router = APIRouter(prefix="/schemes", tags=["Schemes"])


@router.get(
    "/list",
    response_model=SchemeListResponse,
    summary="List all government schemes",
    description="Returns all agricultural schemes stored in PostgreSQL with optional state, department, and text filters."
)
def list_schemes(
    state: Optional[str] = Query(None, description="Filter schemes by state (e.g. 'Gujarat', 'All India')"),
    department: Optional[str] = Query(None, description="Filter schemes by department name"),
    search: Optional[str] = Query(None, description="Text search across scheme name, description, and benefit"),
    skip: int = Query(0, ge=0, description="Offset for pagination"),
    limit: int = Query(100, ge=1, le=200, description="Max schemes to return"),
    db: Session = Depends(get_db)
):
    total, schemes = SchemeService.get_schemes(
        db=db,
        state=state,
        department=department,
        search=search,
        skip=skip,
        limit=limit
    )
    return SchemeListResponse(total=total, items=schemes)


@router.get(
    "/{scheme_id}",
    response_model=SchemeDetailOut,
    summary="Get scheme details by ID",
    description="Retrieves a single scheme with full description, benefit, and structured eligibility rules."
)
def get_scheme(
    scheme_id: int = Path(..., ge=1, description="Primary key ID of the scheme"),
    db: Session = Depends(get_db)
):
    return SchemeService.get_scheme_by_id(db=db, scheme_id=scheme_id)

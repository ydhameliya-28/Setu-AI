"""
backend/routers/locator.py - API router for locating agricultural service centers.
Provides Krishi Vigyan Kendra (KVK), Common Service Centers (CSC / Jan Seva Kendra),
and authorized tractor/solar equipment dealers.
"""

from typing import Optional
from fastapi import APIRouter, Query, Response
from backend.services.locator_service import LocatorService
from backend.models.schemas import LocatorResponse

router = APIRouter(prefix="/locator", tags=["Center Locator"])


@router.get(
    "/centers",
    response_model=LocatorResponse,
    summary="Locate KVK, CSC centers and equipment dealers",
    description="Returns contact details and addresses for KVK, Jan Seva Kendras, and authorized equipment dealers for a district or pincode."
)
def get_centers(
    response: Response,
    district: Optional[str] = Query("Rajkot", description="District name (e.g. Rajkot, Mehsana, Anand, Junagadh, Ahmedabad)"),
    pincode: Optional[str] = Query(None, description="6-digit Indian Postal PIN code (e.g. 360003, 384017)")
):
    centers_data = LocatorService.get_centers_by_district(district=district, pincode=pincode)
    response.headers["Cache-Control"] = "public, max-age=300, stale-while-revalidate=3600"
    return LocatorResponse(**centers_data)


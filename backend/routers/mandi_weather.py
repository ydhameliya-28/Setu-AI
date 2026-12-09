"""
backend/routers/mandi_weather.py - API router for live APMC Mandi commodity rates
and proactive PMFBY weather advisories.
"""

from typing import Optional, List
from fastapi import APIRouter, Query, Response
from backend.services.mandi_weather_service import MandiWeatherService
from backend.models.schemas import MandiPricesResponse, WeatherAdvisoryResponse

router = APIRouter(prefix="", tags=["Mandi & Weather"])


@router.get(
    "/mandi/states",
    response_model=List[str],
    summary="Get all represented Indian states",
    description="Returns list of Indian states represented in Setu AI."
)
def get_mandi_states(response: Response) -> List[str]:
    response.headers["Cache-Control"] = "public, max-age=3600, stale-while-revalidate=86400"
    return MandiWeatherService.get_states()


@router.get(
    "/mandi/districts",
    response_model=List[str],
    summary="Get all Indian cities and districts",
    description="Returns complete catalog of Indian cities and districts with optional state filter."
)
def get_mandi_districts(
    response: Response,
    state: Optional[str] = Query(None, description="Optional state filter (e.g. Gujarat, Maharashtra, Rajasthan)")
) -> List[str]:
    response.headers["Cache-Control"] = "public, max-age=3600, stale-while-revalidate=86400"
    return MandiWeatherService.get_all_districts(state=state)


@router.get(
    "/mandi/prices",
    response_model=MandiPricesResponse,
    summary="Get live APMC Mandi commodity prices",
    description="Returns daily APMC auction prices per 20 kg (Mann) and Quintal with price trend for major crops in the district."
)
def get_mandi_prices(
    response: Response,
    district: Optional[str] = Query("Rajkot", description="District or APMC market name (e.g. Rajkot, Mehsana, Anand, Junagadh)")
):
    data = MandiWeatherService.get_mandi_prices(district=district)
    response.headers["Cache-Control"] = "public, max-age=180, stale-while-revalidate=1800"
    return MandiPricesResponse(**data)


@router.get(
    "/weather/advisory",
    response_model=WeatherAdvisoryResponse,
    summary="Get real-time weather & PMFBY insurance advisory",
    description="Returns current weather metrics along with proactive multilingual PMFBY crop loss claim advisories."
)
def get_weather_advisory(
    response: Response,
    district: Optional[str] = Query("Rajkot", description="District name (e.g. Rajkot, Mehsana, Anand)")
):
    data = MandiWeatherService.get_weather_advisory(district=district)
    response.headers["Cache-Control"] = "public, max-age=180, stale-while-revalidate=1800"
    return WeatherAdvisoryResponse(**data)


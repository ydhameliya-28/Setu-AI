"""
backend/ai_tools.py - Standalone tool functions for Gemini Tool Calling (Function Calling).

Each function wraps an existing Setu AI backend service with clear type hints,
detailed docstrings (so Gemini knows when to call it), and safe error handling.
"""

import logging
from typing import Any, Dict, List

logger = logging.getLogger("setu_ai.ai_tools")


def search_government_schemes(query: str, state: str = "", limit: int = 3) -> Dict[str, Any]:
    """Search the 929+ Indian government agricultural schemes using FAISS vector search.

    Call this tool when the user asks about government schemes, subsidies,
    financial assistance, loans, crop insurance (PMFBY), solar pumps, tractors,
    PM-KISAN, Kisan Credit Card (KCC), eligibility, or required documents.

    Do NOT call this tool for simple greetings, general farming small talk,
    or questions that are purely about live mandi prices or weather.

    Args:
        query: The farmer's search query about a scheme or subsidy.
        state: Optional Indian state name (e.g. "Gujarat", "Maharashtra"). Leave empty if unknown.
        limit: Number of distinct schemes to return (between 1 and 10). Default is 3.

    Returns:
        A dict with status, count, and a list of matching schemes (name, department, state, link, details).
    """
    try:
        from backend.retriever import detect_target_state, retrieve_relevant_chunks

        safe_limit = max(1, min(int(limit or 3), 10))
        resolved_state = detect_target_state(query, fallback_state=state.strip() or None)
        docs = retrieve_relevant_chunks(
            query=query,
            k=safe_limit,
            user_state=resolved_state,
        )

        schemes: List[Dict[str, Any]] = []
        for doc in docs:
            meta = doc.metadata or {}
            schemes.append({
                "scheme_name": meta.get("scheme_name"),
                "department": meta.get("department"),
                "state": meta.get("state", "All India"),
                "application_link": meta.get("application_link"),
                "content": (doc.page_content or "")[:1500],
            })

        return {
            "status": "ok",
            "count": len(schemes),
            "schemes": schemes,
        }
    except Exception as exc:
        logger.warning(f"search_government_schemes tool failed: {exc}")
        return {
            "status": "error",
            "message": "Could not search government schemes right now.",
            "count": 0,
            "schemes": [],
        }


def get_mandi_prices(district: str = "Rajkot") -> Dict[str, Any]:
    """Fetch live or latest APMC Mandi crop auction prices for a district or city.

    Call this tool when the user asks about crop prices, mandi bhav, market rates,
    selling prices, or APMC rates (e.g. cotton, groundnut, wheat, onion, cumin, soybean).

    You can call this tool in parallel with get_weather_update if the user asks for both.

    Args:
        district: District or city name (e.g. "Rajkot", "Bhavnagar", "Mehsana", "Nashik").

    Returns:
        A dict containing APMC yard details, data source, and a list of crop prices (per 20 kg and quintal).
    """
    try:
        from backend.services.mandi_weather_service import MandiWeatherService

        clean_district = (district or "Rajkot").strip() or "Rajkot"
        data = MandiWeatherService.get_mandi_prices(district=clean_district)

        # Keep the top 12 crops so Gemini responds quickly and cleanly
        commodities = []
        for item in (data.get("commodities") or [])[:12]:
            commodities.append({
                "crop": item.get("crop_en"),
                "crop_gu": item.get("crop_gu"),
                "crop_hi": item.get("crop_hi"),
                "min_price_20kg": item.get("min_price_20kg"),
                "max_price_20kg": item.get("max_price_20kg"),
                "modal_price_20kg": item.get("modal_price_20kg"),
                "price_per_quintal": item.get("price_per_quintal"),
                "trend": item.get("trend"),
                "change": item.get("change"),
            })

        return {
            "status": "ok",
            "district": data.get("district", clean_district),
            "apmc_name": data.get("apmc_name"),
            "arrival_date": data.get("arrival_date"),
            "is_live_feed": bool(data.get("is_live_feed", False)),
            "data_source": data.get("data_source"),
            "commodities": commodities,
        }
    except Exception as exc:
        logger.warning(f"get_mandi_prices tool failed for '{district}': {exc}")
        return {
            "status": "error",
            "message": f"Could not fetch mandi prices for {district} right now.",
            "district": district,
            "commodities": [],
        }


def get_weather_update(district: str = "Rajkot") -> Dict[str, Any]:
    """Fetch current weather conditions and PMFBY crop insurance weather advisory.

    Call this tool when the user asks about weather, temperature, rain, forecast,
    humidity, wind, storms, or weather-related crop protection / PMFBY alerts.

    You can call this tool in parallel with get_mandi_prices if the user asks for both.

    Args:
        district: District or city name (e.g. "Rajkot", "Bhavnagar", "Surat", "Pune").

    Returns:
        A dict with temperature, condition, humidity, wind, rain probability, alert level, and PMFBY advisory.
    """
    try:
        from backend.services.mandi_weather_service import MandiWeatherService

        clean_district = (district or "Rajkot").strip() or "Rajkot"
        data = MandiWeatherService.get_weather_advisory(district=clean_district)

        return {
            "status": "ok",
            "district": data.get("district", clean_district),
            "temp_c": data.get("temp_c"),
            "condition": data.get("condition"),
            "humidity_pct": data.get("humidity_pct"),
            "wind_kmh": data.get("wind_kmh"),
            "rain_probability_pct": data.get("rain_probability_pct"),
            "alert_level": data.get("alert_level"),
            "is_live_sensor": bool(data.get("is_live_sensor", False)),
            "source": data.get("source"),
            "pmfby_advisory_en": data.get("pmfby_advisory_en"),
            "pmfby_advisory_gu": data.get("pmfby_advisory_gu"),
            "pmfby_advisory_hi": data.get("pmfby_advisory_hi"),
        }
    except Exception as exc:
        logger.warning(f"get_weather_update tool failed for '{district}': {exc}")
        return {
            "status": "error",
            "message": f"Could not fetch weather update for {district} right now.",
            "district": district,
        }

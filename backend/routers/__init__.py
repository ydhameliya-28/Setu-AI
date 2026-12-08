"""
backend/routers/__init__.py
"""

from backend.routers.schemes import router as schemes_router, get_scheme_deadline_info
from backend.routers.rag import router as rag_router
from backend.routers.eligibility import router as eligibility_router
from backend.routers.profile import router as profile_router
from backend.routers.ocr import router as ocr_router
from backend.routers.whatsapp import router as whatsapp_router
from backend.routers.locator import router as locator_router
from backend.routers.mandi_weather import router as mandi_weather_router
from backend.routers.auth import router as auth_router
from backend.routers.reviews import router as reviews_router

__all__ = [
    "schemes_router",
    "rag_router",
    "eligibility_router",
    "profile_router",
    "ocr_router",
    "whatsapp_router",
    "locator_router",
    "mandi_weather_router",
    "auth_router",
    "reviews_router",
    "get_scheme_deadline_info"
]

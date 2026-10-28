"""
backend/routers/__init__.py
"""

from backend.routers.schemes import router as schemes_router
from backend.routers.rag import router as rag_router
from backend.routers.eligibility import router as eligibility_router
from backend.routers.profile import router as profile_router

__all__ = [
    "schemes_router",
    "rag_router",
    "eligibility_router",
    "profile_router"
]

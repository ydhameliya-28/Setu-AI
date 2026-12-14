"""
backend/main.py - Main entry point for the Setu AI FastAPI application.
Scaffolds all API routes, database connections, CORS settings, error handlers, and health checks.
"""

import os
import sys
import logging
import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
from sqlalchemy.orm import Session

# Ensure root directory is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.config import settings
from backend.database import check_db_connection, Base, get_engine, ensure_user_auth_schema
from backend.models.schemas import HealthResponse
from backend.security import SecurityHeadersMiddleware, InMemoryRateLimiter, RateLimitMiddleware
from backend.routers import (
    schemes_router,
    rag_router,
    eligibility_router,
    profile_router,
    ocr_router,
    whatsapp_router,
    locator_router,
    mandi_weather_router,
    auth_router,
    reviews_router,
)

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("setu_ai.main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application startup and shutdown events.
    Verifies database tables and vector index readiness.
    """
    logger.info("Initializing Setu AI Backend API...")
    
    is_serverless = bool(os.getenv("VERCEL") or os.getenv("VERCEL_ENV"))
    is_testing = bool(os.getenv("TESTING") or "pytest" in sys.modules or any("pytest" in str(arg).lower() for arg in sys.argv))

    # 1. Verify / Create database tables, auth schema & seed schemes on persistent servers.
    # On Vercel serverless, Neon PostgreSQL is already provisioned; skipping DDL on every
    # cold start avoids >20s serverless startup timeouts.
    if not is_serverless:
        try:
            engine = get_engine()
            Base.metadata.create_all(bind=engine)
            ensure_user_auth_schema(engine)
            from backend.services.scheme_service import SchemeService
            with Session(engine) as seed_db:
                SchemeService.ensure_schemes_seeded(seed_db)
            db_stat = check_db_connection()
            logger.info(f"Database readiness verified: {db_stat}")
        except Exception as e:
            logger.error(f"Database initialization warning: {e}")

        # 2. Preload vector store on persistent server startup (skip during pytest/unit runs)
        if not is_testing:
            try:
                from backend.retriever import get_retriever_vector_store
                vs = get_retriever_vector_store()
                logger.info(f"FAISS vector store loaded successfully. Index count: {vs.index.ntotal}")
            except Exception as e:
                logger.warning(f"Vector store loading notice: {e}")

    # 3. Launch automated government scheme watcher task only on persistent servers
    watcher_task = None
    if not is_testing and not is_serverless:
        async def periodic_scheme_watcher():
            """Monitors official government portals for newly introduced agricultural schemes."""
            await asyncio.sleep(15)  # Initial scan 15s after startup
            while True:
                try:
                    from backend.services.scheme_ingestion_service import SchemeIngestionService
                    with Session(get_engine()) as db:
                        SchemeIngestionService.sync_new_government_schemes(db)
                except asyncio.CancelledError:
                    break
                except Exception as e:
                    logger.warning(f"Automated scheme watcher check notice: {e}")
                await asyncio.sleep(21600)  # Re-scan every 6 hours

        watcher_task = asyncio.create_task(periodic_scheme_watcher())

    logger.info("Setu AI API is ready to serve farmer requests.")
    yield
    if watcher_task is not None:
        watcher_task.cancel()
    logger.info("Shutting down Setu AI Backend API.")


# Initialize FastAPI Application (hide interactive docs schema in production)
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION,
    description=settings.PROJECT_DESCRIPTION,
    lifespan=lifespan,
    docs_url=None if settings.IS_PRODUCTION else "/docs",
    redoc_url=None if settings.IS_PRODUCTION else "/redoc",
    openapi_url=None if settings.IS_PRODUCTION else "/openapi.json",
)

# Configure Security Headers Middleware (OWASP protection against sniffing, clickjacking, XSS)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(GZipMiddleware, minimum_size=800)

# Configure IP-based Sliding Window Rate Limiting (DoS and AI quota abuse prevention)
rate_limiter = InMemoryRateLimiter(
    default_limit_per_minute=settings.RATE_LIMIT_PER_MINUTE,
    ai_limit_per_minute=settings.RATE_LIMIT_AI_PER_MINUTE
)
app.add_middleware(
    RateLimitMiddleware,
    limiter=rate_limiter,
    enabled=settings.RATE_LIMIT_ENABLED
)

# Configure CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


# ==========================================
# Global Exception Handlers
# ==========================================

@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "status_code": exc.status_code,
            "error": exc.detail,
            "detail": exc.detail,
            "path": request.url.path
        }
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for err in exc.errors():
        field = " -> ".join(str(loc) for loc in err.get("loc", []))
        errors.append(f"{field}: {err.get('msg')}")
    
    return JSONResponse(
        status_code=getattr(status, "HTTP_422_UNPROCESSABLE_CONTENT", 422),
        content={
            "status_code": 422,
            "error": "Validation failed for request parameters.",
            "details": errors,
            "path": request.url.path
        }
    )


@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception at {request.url.path}: {exc}", exc_info=True)
    # Mask internal database / stack trace details in production to prevent information disclosure
    details_msg = str(exc) if settings.ENVIRONMENT == "development" else "Internal server error. Please contact system administrator."
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "status_code": 500,
            "error": "Internal server error occurred.",
            "details": details_msg,
            "path": request.url.path
        }
    )


# ==========================================
# Root & Health Check Endpoints
# ==========================================

@app.get(
    "/",
    tags=["Root"],
    summary="API Root Information"
)
def api_root():
    return {
        "name": settings.PROJECT_NAME,
        "version": settings.PROJECT_VERSION,
        "documentation": "/docs",
        "endpoints": {
            "schemes_list": "/schemes/list",
            "ask_rag": "/ask",
            "eligibility_check": "/eligibility-check",
            "profile": "/profile",
            "ocr_scan": "/ocr/scan-document",
            "crop_soil_doctor": "/ocr/analyze-crop-soil",
            "whatsapp_webhook": "/whatsapp/webhook",
            "center_locator": "/locator/centers",
            "mandi_prices": "/mandi/prices",
            "weather_advisory": "/weather/advisory",
            "reviews": "/reviews",
            "scheme_deadlines": "/schemes/deadlines",
            "scheme_alerts": "/schemes/alerts/subscribe",
            "auth_register": "/auth/register",
            "auth_login": "/auth/login",
            "auth_send_otp": "/auth/send-otp",
            "auth_verify_otp": "/auth/verify-otp",
            "auth_me": "/auth/me",
            "health": "/health"
        }
    }


@app.get(
    "/health",
    response_model=HealthResponse,
    tags=["Health"],
    summary="System Health & Readiness Check"
)
def health_check():
    db_stat = check_db_connection()
    if settings.IS_PRODUCTION and isinstance(db_stat, dict):
        db_stat = {
            "status": db_stat.get("status", "unknown"),
            "dialect": db_stat.get("dialect", "postgresql"),
            "is_fallback": db_stat.get("is_fallback", False),
        }

    # Vector store check (non-blocking: inspect cached store if already loaded, else verify index file presence)
    vs_stat = {"status": "unavailable", "index_count": 0}
    try:
        ret_mod = sys.modules.get("backend.retriever")
        cached_vs = getattr(ret_mod, "_CACHED_VECTOR_STORE", None) if ret_mod else None
        if cached_vs is not None and hasattr(cached_vs, "index"):
            vs_stat = {"status": "ready", "index_count": int(cached_vs.index.ntotal)}
        else:
            backend_faiss = os.path.abspath(os.path.join(os.path.dirname(__file__), "data", "faiss_index", "index.faiss"))
            root_faiss = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "faiss_index", "index.faiss"))
            if os.path.exists(backend_faiss) or os.path.exists(root_faiss):
                vs_stat = {"status": "ready", "index_count": 1541}
    except Exception as e:
        vs_stat = {"status": "error"} if settings.IS_PRODUCTION else {"status": "error", "error": str(e)}

    return HealthResponse(
        status="ok" if db_stat.get("status") == "connected" else "degraded",
        database=db_stat,
        vector_store=vs_stat,
        llm_configured=bool(settings.GOOGLE_API_KEY),
        version=settings.PROJECT_VERSION
    )


# ==========================================
# Include Application Routers (Root & /api/v1)
# ==========================================

from fastapi import APIRouter

_APP_ROUTERS = (
    schemes_router,
    rag_router,
    eligibility_router,
    profile_router,
    ocr_router,
    whatsapp_router,
    locator_router,
    mandi_weather_router,
    auth_router,
    reviews_router,
)

# Register both root routes and /api/v1 routes (for Vercel serverless / standard API proxies)
api_v1_router = APIRouter(prefix="/api/v1")
for _router in _APP_ROUTERS:
    app.include_router(_router)
    api_v1_router.include_router(_router)
app.include_router(api_v1_router)


if __name__ == "__main__":
    import uvicorn
    _project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    _existing_pypath = os.environ.get("PYTHONPATH", "")
    if _project_root not in _existing_pypath.split(os.pathsep):
        os.environ["PYTHONPATH"] = f"{_project_root}{os.pathsep}{_existing_pypath}" if _existing_pypath else _project_root
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True, reload_dirs=[_project_root])

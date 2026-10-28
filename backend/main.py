"""
backend/main.py - Main entry point for the Setu AI FastAPI application.
Scaffolds all API routes, database connections, CORS settings, error handlers, and health checks.
"""

import os
import sys
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

# Ensure root directory is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.config import settings
from backend.database import check_db_connection, Base, get_engine
from backend.models.schemas import HealthResponse
from backend.routers import schemes_router, rag_router, eligibility_router, profile_router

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
    
    # 1. Verify / Create database tables
    try:
        engine = get_engine()
        Base.metadata.create_all(bind=engine)
        db_stat = check_db_connection()
        logger.info(f"Database readiness verified: {db_stat}")
    except Exception as e:
        logger.error(f"Database initialization warning: {e}")

    # 2. Check vector store availability
    try:
        from backend.retriever import get_retriever_vector_store
        vs = get_retriever_vector_store()
        logger.info(f"FAISS vector store loaded successfully. Index count: {vs.index.ntotal}")
    except Exception as e:
        logger.warning(f"Vector store loading notice: {e}")

    logger.info("Setu AI API is ready to serve farmer requests.")
    yield
    logger.info("Shutting down Setu AI Backend API.")


# Initialize FastAPI Application
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION,
    description=settings.PROJECT_DESCRIPTION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json"
)

# Configure CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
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
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "status_code": 500,
            "error": "Internal server error occurred.",
            "details": str(exc),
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
    
    # Vector store check
    vs_stat = {"status": "unavailable", "index_count": 0}
    try:
        from backend.retriever import get_retriever_vector_store
        vs = get_retriever_vector_store()
        vs_stat = {
            "status": "ready",
            "index_count": vs.index.ntotal if vs and hasattr(vs, "index") else 0
        }
    except Exception as e:
        vs_stat = {"status": "error", "error": str(e)}

    return HealthResponse(
        status="ok" if db_stat.get("status") == "connected" else "degraded",
        database=db_stat,
        vector_store=vs_stat,
        llm_configured=bool(settings.GOOGLE_API_KEY),
        version=settings.PROJECT_VERSION
    )


# ==========================================
# Include Application Routers
# ==========================================

app.include_router(schemes_router)
app.include_router(rag_router)
app.include_router(eligibility_router)
app.include_router(profile_router)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)

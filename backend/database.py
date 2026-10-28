"""
backend/database.py - Database connection, engine initialization, and session dependency.
Supports primary PostgreSQL with automatic fallback to SQLite for local resilient operation.
"""

import logging
from typing import Generator
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from backend.config import settings

logger = logging.getLogger("setu_ai.database")
logging.basicConfig(level=logging.INFO)

Base = declarative_base()

# Attempt to configure engine: Primary PostgreSQL, fallback to SQLite
_engine = None
_using_fallback = False

def get_engine():
    global _engine, _using_fallback
    if _engine is not None:
        return _engine

    try:
        # Try connecting to PostgreSQL
        pg_engine = create_engine(
            settings.DATABASE_URL,
            pool_pre_ping=True,
            pool_recycle=3600,
            connect_args={"connect_timeout": 10}
        )
        # Test connection immediately
        with pg_engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info(f"Connected to PostgreSQL database successfully at {pg_engine.url.host}:{pg_engine.url.port or 5432}/{pg_engine.url.database}")
        _engine = pg_engine
        _using_fallback = False
        return _engine
    except Exception as e:
        logger.warning(
            f"PostgreSQL connection failed ({e}). "
            f"Falling back to local SQLite database at {settings.SQLITE_URL}..."
        )
        sqlite_engine = create_engine(
            settings.SQLITE_URL,
            connect_args={"check_same_thread": False}
        )
        _engine = sqlite_engine
        _using_fallback = True
        return _engine

# Initialize sessionmaker factory
def get_session_factory():
    engine = get_engine()
    return sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db() -> Generator[Session, None, None]:
    """
    FastAPI dependency yielding a SQLAlchemy session per request.
    Ensures safe rollback on exception and automatic session closure.
    """
    session_factory = get_session_factory()
    db = session_factory()
    try:
        yield db
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()

def check_db_connection() -> dict:
    """
    Checks database connectivity and returns metadata.
    """
    engine = get_engine()
    dialect = engine.dialect.name
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        host_name = "local_sqlite"
        if dialect == "postgresql":
            host_name = engine.url.host or settings.DB_HOST

        return {
            "status": "connected",
            "dialect": dialect,
            "is_fallback": _using_fallback,
            "host": host_name
        }
    except Exception as exc:
        return {
            "status": "error",
            "dialect": dialect,
            "error": str(exc)
        }

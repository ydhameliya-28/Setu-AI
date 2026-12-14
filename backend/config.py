"""
backend/config.py - Application configuration and environment variables.
"""

import os
from typing import List
from dotenv import load_dotenv

# Load .env file from project root
load_dotenv()

class Settings:
    PROJECT_NAME: str = "Setu AI - Agritech Scheme Backend"
    PROJECT_VERSION: str = "1.0.0"
    PROJECT_DESCRIPTION: str = (
        "FastAPI backend for Setu AI delivering agricultural scheme intelligence, "
        "multilingual RAG answering (English, Hindi, Gujarati), rule-based eligibility matching, "
        "and farmer profile persistence in PostgreSQL."
    )

    # Database Configuration
    DB_HOST: str = os.getenv("DB_HOST", "localhost")
    DB_PORT: str = os.getenv("DB_PORT", "5432")
    DB_NAME: str = os.getenv("DB_NAME", "postgres")
    DB_USER: str = os.getenv("DB_USER", "postgres")
    DB_PASS: str = os.getenv("DB_PASS", "postgres")
    
    # Cloud-hosted or custom DATABASE_URL
    @staticmethod
    def _normalize_db_url(url: str) -> str:
        if not url:
            return url
        # Convert legacy postgres:// to postgresql+psycopg2://
        if url.startswith("postgres://"):
            return url.replace("postgres://", "postgresql+psycopg2://", 1)
        # Ensure postgresql:// uses psycopg2 driver explicitly
        if url.startswith("postgresql://") and not url.startswith("postgresql+"):
            return url.replace("postgresql://", "postgresql+psycopg2://", 1)
        return url

    # SQLite fallback path if PostgreSQL is offline (use writable /tmp on read-only Vercel serverless)
    _default_sqlite_name = "/tmp/local_database.db" if (os.getenv("VERCEL") or os.getenv("VERCEL_ENV")) else os.path.join(os.path.dirname(__file__), "local_database.db")
    _sqlite_local = os.path.abspath(_default_sqlite_name)
    _env_sqlite_path = os.getenv("SQLITE_DB_PATH", "")
    SQLITE_DB_PATH: str = os.path.abspath(_env_sqlite_path) if _env_sqlite_path else _sqlite_local

    SQLITE_URL: str = f"sqlite:///{SQLITE_DB_PATH.replace(os.sep, '/')}"

    _raw_database_url: str = os.getenv("DATABASE_URL") or os.getenv("POSTGRES_URL", "")
    if _raw_database_url and _raw_database_url.startswith("sqlite"):
        DATABASE_URL: str = _raw_database_url if ":///" in _raw_database_url else SQLITE_URL
    else:
        DATABASE_URL: str = (
            _normalize_db_url(_raw_database_url)
            if _raw_database_url
            else f"postgresql+psycopg2://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
        )

    # Google Gemini AI & Google OAuth
    GOOGLE_API_KEY: str = os.getenv("GOOGLE_API_KEY", "")
    GOOGLE_CLIENT_ID: str = os.getenv("GOOGLE_CLIENT_ID", "")
    GOOGLE_CLIENT_SECRET: str = os.getenv("GOOGLE_CLIENT_SECRET", "")
    GOOGLE_REDIRECT_URI: str = os.getenv("GOOGLE_REDIRECT_URI", "http://localhost:8501")

    # Environment & Security
    ENVIRONMENT: str = (
        os.getenv("ENVIRONMENT")
        or ("production" if os.getenv("VERCEL_ENV") == "production" or os.getenv("VERCEL") == "1" else "development")
    ).lower()
    IS_PRODUCTION: bool = ENVIRONMENT == "production"
    RATE_LIMIT_ENABLED: bool = os.getenv("RATE_LIMIT_ENABLED", "true").lower() in ("true", "1", "yes")
    RATE_LIMIT_PER_MINUTE: int = int(os.getenv("RATE_LIMIT_PER_MINUTE", "100"))
    RATE_LIMIT_AI_PER_MINUTE: int = int(os.getenv("RATE_LIMIT_AI_PER_MINUTE", "25"))
    MAX_UPLOAD_SIZE_MB: int = int(os.getenv("MAX_UPLOAD_SIZE_MB", "5"))

    # Authentication & JWT Configuration
    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "setu-ai-production-super-secret-key-agritech-2026")
    JWT_EXPIRATION_HOURS: int = int(os.getenv("JWT_EXPIRATION_HOURS", "720"))  # 30 days default

    # SMS Gateway Configuration (Twilio / Fast2SMS / Indian Gateways)
    TWILIO_ACCOUNT_SID: str = os.getenv("TWILIO_ACCOUNT_SID", "")
    TWILIO_AUTH_TOKEN: str = os.getenv("TWILIO_AUTH_TOKEN", "")
    TWILIO_PHONE_NUMBER: str = os.getenv("TWILIO_PHONE_NUMBER", "")
    FAST2SMS_API_KEY: str = os.getenv("FAST2SMS_API_KEY", "")

    # SMTP Email Configuration (Gmail / SendGrid / Custom SMTP)
    SMTP_HOST: str = os.getenv("SMTP_HOST", "")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USER: str = os.getenv("SMTP_USER", "")
    SMTP_PASS: str = os.getenv("SMTP_PASS", "")
    SMTP_FROM: str = os.getenv("SMTP_FROM", "Setu AI <no-reply@setuai.org>")

    # CORS Origins (Configurable via environment variable)
    @staticmethod
    def _parse_cors_origins() -> List[str]:
        env_origins = os.getenv("CORS_ORIGINS", "")
        if env_origins:
            return [o.strip() for o in env_origins.split(",") if o.strip()]
        # Default development and production origins
        return [
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:8501",
            "http://127.0.0.1:8501",
            "http://localhost:8000",
            "http://127.0.0.1:8000",
            "https://setu-ai-gold.vercel.app"
        ]

    CORS_ORIGINS: List[str] = _parse_cors_origins()

settings = Settings()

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

    _raw_database_url: str = os.getenv("DATABASE_URL", "")
    DATABASE_URL: str = (
        _normalize_db_url(_raw_database_url)
        if _raw_database_url
        else f"postgresql+psycopg2://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
    )

    # SQLite fallback path if PostgreSQL is offline
    SQLITE_DB_PATH: str = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "local_database.db")
    )
    SQLITE_URL: str = f"sqlite:///{SQLITE_DB_PATH}"

    # Google Gemini AI
    GOOGLE_API_KEY: str = os.getenv("GOOGLE_API_KEY", "")

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:8501",  # Streamlit default
        "http://127.0.0.1:8501",
        "http://localhost:3000",  # React default
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "*"
    ]

settings = Settings()

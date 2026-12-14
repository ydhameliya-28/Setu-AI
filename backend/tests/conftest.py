"""
backend/tests/conftest.py - Pytest fixtures for FastAPI TestClient and test setup.
"""

import sys
import os
import pytest
from fastapi.testclient import TestClient

# Ensure root directory is on PYTHONPATH
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from backend.main import app, rate_limiter
from backend.database import get_db, get_engine


@pytest.fixture(autouse=True)
def _reset_rate_limiter_between_tests():
    rate_limiter.requests.clear()
    rate_limiter.ai_requests.clear()
    yield


@pytest.fixture(scope="session")
def client():
    """
    Session-wide FastAPI TestClient.
    """
    with TestClient(app) as test_client:
        yield test_client

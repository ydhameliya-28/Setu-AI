"""
backend/tests/test_reviews.py - Unit & integration tests for User Review submission, validation, and listing.
"""

import os
import tempfile
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.main import app
from backend.database import Base, get_db


@pytest.fixture()
def isolated_reviews_client():
    fd, db_path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    test_engine = create_engine(
        f"sqlite:///{db_path.replace(os.sep, '/')}",
        connect_args={"check_same_thread": False},
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as tc:
            yield tc
    finally:
        app.dependency_overrides.pop(get_db, None)
        test_engine.dispose()
        if os.path.exists(db_path):
            os.remove(db_path)


def test_list_reviews_empty_initial_state(isolated_reviews_client: TestClient):
    res = isolated_reviews_client.get("/api/v1/reviews")
    assert res.status_code == 200
    data = res.json()
    assert data["total_reviews"] == 0
    assert data["average_rating"] == 0.0
    assert data["rating_breakdown"] == {"5": 0, "4": 0, "3": 0, "2": 0, "1": 0}
    assert data["items"] == []


def test_create_and_list_reviews_persists_summary(isolated_reviews_client: TestClient):
    payload_one = {
        "reviewer_name": "  Rameshbhai   Patel ",
        "location": " Rajkot, Gujarat ",
        "rating": 5,
        "category": "eligibility engine",
        "comment": "  Found 40+ Gujarat i-Khedut schemes matching our 1.5 hectare land record quickly.  ",
    }
    res1 = isolated_reviews_client.post("/api/v1/reviews", json=payload_one)
    assert res1.status_code == 201
    item1 = res1.json()
    assert item1["reviewer_name"] == "Rameshbhai Patel"
    assert item1["location"] == "Rajkot, Gujarat"
    assert item1["rating"] == 5
    assert item1["category"] == "Eligibility Engine"

    payload_two = {
        "reviewer_name": "Suresh Nair",
        "location": "Thrissur, Kerala",
        "rating": 4,
        "category": "Kisan AI Assistant",
        "comment": "Voice explanations and district matching worked reliably for Kerala crops.",
    }
    res2 = isolated_reviews_client.post("/reviews", json=payload_two)
    assert res2.status_code == 201

    list_res = isolated_reviews_client.get("/api/v1/reviews")
    assert list_res.status_code == 200
    summary = list_res.json()
    assert summary["total_reviews"] == 2
    assert summary["average_rating"] == 4.5
    assert summary["rating_breakdown"] == {"5": 1, "4": 1, "3": 0, "2": 0, "1": 0}
    assert len(summary["items"]) == 2
    assert summary["items"][0]["reviewer_name"] == "Suresh Nair"


@pytest.mark.parametrize(
    "bad_payload",
    [
        {"reviewer_name": "A", "rating": 5, "category": "Overall Platform", "comment": "Very helpful platform for farmers."},
        {"reviewer_name": "   ", "rating": 5, "category": "Overall Platform", "comment": "Very helpful platform for farmers."},
        {"reviewer_name": "Mahesh", "rating": 6, "category": "Overall Platform", "comment": "Very helpful platform for farmers."},
        {"reviewer_name": "Mahesh", "rating": 0, "category": "Overall Platform", "comment": "Very helpful platform for farmers."},
        {"reviewer_name": "Mahesh", "rating": 4, "category": "Overall Platform", "comment": "Too short"},
        {"reviewer_name": "Mahesh", "rating": 5, "category": "Overall Platform", "comment": "<script>alert(1)</script> helpful app"},
        {"reviewer_name": "Mahesh", "rating": 5, "category": "Overall Platform", "comment": "Visit https://spam.example now for subsidies"},
        {"reviewer_name": "Mahesh", "rating": 5, "category": "Unknown Category", "comment": "Very helpful platform for farmers."},
    ],
)
def test_create_review_validation_rejects_invalid_inputs(isolated_reviews_client: TestClient, bad_payload):
    res = isolated_reviews_client.post("/api/v1/reviews", json=bad_payload)
    assert res.status_code == 422


def test_root_reviews_route_and_vercel_rewrite(isolated_reviews_client: TestClient):
    import json
    from pathlib import Path

    res = isolated_reviews_client.get("/reviews")
    assert res.status_code == 200
    assert res.json()["total_reviews"] == 0

    vercel_cfg = json.loads((Path(__file__).resolve().parents[2] / "vercel.json").read_text(encoding="utf-8"))
    sources = [r.get("source") for r in vercel_cfg.get("rewrites", [])]
    assert "/reviews" in sources
    assert "/reviews/:path*" in sources

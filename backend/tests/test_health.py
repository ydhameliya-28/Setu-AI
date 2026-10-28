"""
backend/tests/test_health.py - Tests for root and health-check endpoints.
"""

from fastapi import status


def test_root_endpoint(client):
    response = client.get("/")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "endpoints" in data
    assert data["endpoints"]["schemes_list"] == "/schemes/list"
    assert data["endpoints"]["ask_rag"] == "/ask"
    assert data["endpoints"]["eligibility_check"] == "/eligibility-check"
    assert data["endpoints"]["profile"] == "/profile"


def test_health_check(client):
    response = client.get("/health")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["status"] in ["ok", "degraded"]
    assert "database" in data
    assert data["database"]["status"] == "connected"
    assert "vector_store" in data

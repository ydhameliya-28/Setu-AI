"""
backend/tests/test_schemes.py - Tests for /schemes endpoints.
"""

from fastapi import status


def test_list_schemes_all(client):
    response = client.get("/schemes/list")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "total" in data
    assert "items" in data
    assert data["total"] >= 20
    assert len(data["items"]) >= 20

    first_item = data["items"][0]
    assert "id" in first_item
    assert "scheme_name" in first_item
    assert "department" in first_item
    assert "benefit" in first_item
    assert "eligibility_rules" in first_item


def test_list_schemes_filter_by_state(client):
    response = client.get("/schemes/list?state=Gujarat")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["total"] > 0
    # Every item returned should apply to All India or Gujarat
    for item in data["items"]:
        rules = item.get("eligibility_rules")
        if rules and rules.get("state"):
            assert "all india" in rules["state"].lower() or "gujarat" in rules["state"].lower()


def test_list_schemes_search(client):
    response = client.get("/schemes/list?search=Kisan")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["total"] > 0
    assert any("kisan" in item["scheme_name"].lower() for item in data["items"])


def test_get_scheme_by_id_success(client):
    # First get list to find an existing ID
    list_res = client.get("/schemes/list?limit=1")
    first_scheme = list_res.json()["items"][0]
    scheme_id = first_scheme["id"]

    response = client.get(f"/schemes/{scheme_id}")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["id"] == scheme_id
    assert data["scheme_name"] == first_scheme["scheme_name"]
    assert "eligibility_rules" in data


def test_get_scheme_by_id_not_found(client):
    response = client.get("/schemes/999999")
    assert response.status_code == status.HTTP_404_NOT_FOUND
    assert "not found" in response.json()["error"].lower()


def test_apply_scheme_submission(client):
    payload = {
        "scheme_id": 1,
        "scheme_name": "PM-KISAN Samman Nidhi Yojana",
        "farmer_name": "Rameshbhai Patel",
        "phone_number": "9876543210",
        "state": "Gujarat",
        "district": "Rajkot",
        "taluka": "Gondal",
        "village": "Moti Paneli",
        "land_size": 1.5,
        "documents_submitted": ["7/12 extract", "Aadhaar copy"]
    }
    response = client.post("/schemes/apply", json=payload)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["success"] is True
    assert "SETU-2026-APP-" in data["application_id"]
    assert data["scheme_name"] == payload["scheme_name"]
    assert data["status"] == "Submitted"


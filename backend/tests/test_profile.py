"""
backend/tests/test_profile.py - Tests for /profile endpoints with PostgreSQL persistence.
"""

from fastapi import status


def test_create_and_get_profile(client):
    test_phone = "+919876543210"
    payload = {
        "phone_number": test_phone,
        "age": 42,
        "land_size": 1.8,
        "income": 110000.0,
        "state": "Gujarat",
        "category": "OBC",
        "occupation": "Farmer",
        "gender": "Male"
    }

    # 1. Create Profile
    post_res = client.post("/profile", json=payload)
    assert post_res.status_code == status.HTTP_201_CREATED
    data = post_res.json()
    assert data["phone_number"] == test_phone
    assert data["age"] == 42
    assert data["land_size"] == 1.8
    assert data["income"] == 110000.0
    assert data["state"] == "Gujarat"
    assert data["matched_schemes_count"] is not None
    assert data["matched_schemes_count"] > 0

    # 2. Get Profile
    get_res = client.get(f"/profile/{test_phone}")
    assert get_res.status_code == status.HTTP_200_OK
    get_data = get_res.json()
    assert get_data["phone_number"] == test_phone
    assert get_data["user_id"] == data["user_id"]
    assert get_data["age"] == 42
    assert get_data["category"] == "OBC"


def test_update_profile(client):
    test_phone = "+919123456789"
    # Create initial
    client.post("/profile", json={
        "phone_number": test_phone,
        "age": 30,
        "land_size": 1.0,
        "state": "Gujarat",
        "occupation": "Farmer"
    })

    # Update land_size and income
    update_res = client.put(f"/profile/{test_phone}", json={
        "land_size": 2.5,
        "income": 180000.0
    })
    assert update_res.status_code == status.HTTP_200_OK
    updated_data = update_res.json()
    assert updated_data["land_size"] == 2.5
    assert updated_data["income"] == 180000.0
    assert updated_data["age"] == 30  # Preserved


def test_get_profile_eligible_schemes(client):
    test_phone = "+919876543210"
    res = client.get(f"/profile/{test_phone}/eligible-schemes")
    assert res.status_code == status.HTTP_200_OK
    data = res.json()
    assert data["eligible_count"] > 0
    assert len(data["eligible_schemes"]) == data["eligible_count"]


def test_profile_not_found(client):
    res = client.get("/profile/9999999999")
    assert res.status_code == status.HTTP_404_NOT_FOUND
    assert "not found" in res.json()["error"].lower()


def test_profile_invalid_phone_validation(client):
    payload = {
        "phone_number": "invalid-phone-abc",
        "state": "Gujarat"
    }
    res = client.post("/profile", json=payload)
    assert res.status_code == 422

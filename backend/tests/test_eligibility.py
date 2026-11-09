"""
backend/tests/test_eligibility.py - Tests for /eligibility-check endpoint.
"""

from fastapi import status


def test_eligibility_small_farmer_gujarat(client):
    payload = {
        "land_size": 1.5,
        "income": 120000.0,
        "state": "Gujarat",
        "category": "General",
        "age": 35,
        "occupation": "Farmer",
        "gender": "Male"
    }
    response = client.post("/eligibility-check", json=payload)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()

    assert data["total_schemes_evaluated"] >= 20
    assert data["eligible_count"] > 0
    assert len(data["eligible_schemes"]) == data["eligible_count"]

    eligible_names = [s["scheme_name"] for s in data["eligible_schemes"]]
    # PM-KISAN, PMFBY, and PM-KMY should be eligible for 1.5 ha farmer in Gujarat
    assert any("PM-KISAN" in name or "Kisan Samman" in name for name in eligible_names)
    assert any("Maan Dhan" in name or "PM-KMY" in name for name in eligible_names)

    # Check reason formatting
    first_eligible = data["eligible_schemes"][0]
    assert first_eligible["is_eligible"] is True
    assert len(first_eligible["reasons"]) > 0
    assert len(first_eligible["disqualification_reasons"]) == 0


def test_eligibility_land_size_disqualification(client):
    """
    PM-KMY has a max land limit of 2.0 hectares. A farmer with 6.0 hectares must be disqualified.
    """
    payload = {
        "land_size": 6.0,
        "income": 300000.0,
        "state": "Gujarat",
        "category": "General",
        "age": 35,
        "occupation": "Farmer"
    }
    response = client.post("/eligibility-check", json=payload)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()

    # Find PM-KMY in ineligible schemes
    pm_kmy = next(
        (s for s in data["ineligible_schemes"] if "Maan Dhan" in s["scheme_name"] or "PM-KMY" in s["scheme_name"]),
        None
    )
    assert pm_kmy is not None
    assert pm_kmy["is_eligible"] is False
    assert any("exceeds maximum allowed 2.0 ha" in r for r in pm_kmy["disqualification_reasons"])


def test_eligibility_state_restriction(client):
    """
    Gujarat-specific schemes must be marked ineligible for a farmer residing in Punjab.
    """
    payload = {
        "land_size": 1.5,
        "income": 150000.0,
        "state": "Punjab",
        "category": "General",
        "age": 40,
        "occupation": "Farmer"
    }
    response = client.post("/eligibility-check", json=payload)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()

    ineligible_names = [s["scheme_name"] for s in data["ineligible_schemes"]]
    # Gujarat tractor mechanization subsidy (or i-Khedut Tractor Sahay) is Gujarat-only
    assert any(("Tractor" in name and "Gujarat" in name) or "Tractor Sahay" in name or "Kisan Sahay" in name for name in ineligible_names)

    tractor_scheme = next((s for s in data["ineligible_schemes"] if ("Tractor" in s["scheme_name"] and "Gujarat" in s["scheme_name"]) or "Tractor Sahay" in s["scheme_name"]), None)
    assert tractor_scheme is not None
    assert any("Punjab" in r for r in tractor_scheme["disqualification_reasons"])


def test_eligibility_cattle_rearer_occupation(client):
    """
    Cattle rearer occupation should match Livestock and Pashupalan schemes.
    """
    payload = {
        "land_size": 0.5,
        "income": 80000.0,
        "state": "Gujarat",
        "category": "OBC",
        "age": 30,
        "occupation": "Cattle Rearer"
    }
    response = client.post("/eligibility-check", json=payload)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()

    eligible_names = [s["scheme_name"] for s in data["eligible_schemes"]]
    assert any("Livestock" in name or "Pashupalan" in name for name in eligible_names)


def test_eligibility_get_endpoint(client):
    response = client.get("/eligibility-check?land_size=1.2&state=Gujarat&income=100000")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["eligible_count"] > 0
    assert data["user_profile_summary"]["state"] == "Gujarat"

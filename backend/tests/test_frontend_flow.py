"""
backend/tests/test_frontend_flow.py - End-to-end integration tests simulating real user flows
performed through the Streamlit frontend.
"""

from unittest.mock import patch
import pytest
from frontend.api_client import SetuApiClient
from frontend.translations import get_text, TRANSLATIONS


def test_api_client_health(client):
    """Test health check routing used by frontend status pill."""
    api = SetuApiClient(base_url="http://testserver")
    with patch("requests.get") as mock_get:
        mock_get.return_value.status_code = 200
        mock_get.return_value.json.return_value = {"status": "healthy"}
        
        health = api.check_health()
        assert health["online"] is True
        assert health["data"]["status"] == "healthy"


def test_frontend_profile_and_eligibility_flow(client):
    """
    Simulates a farmer filling in the profile form on the Streamlit frontend:
    - Gujarat small farmer (1.5 ha, ₹95,000 income, OBC, Farmer, age 35)
    - Verifies matching schemes list, eligibility reasons, benefits, and links.
    """
    payload = {
        "land_size": 1.5,
        "income": 95000.0,
        "state": "Gujarat",
        "category": "OBC",
        "age": 35,
        "occupation": "Farmer",
        "gender": "Male"
    }
    
    resp = client.post("/eligibility-check", json=payload)
    assert resp.status_code == 200
    data = resp.json()

    assert data["total_schemes_evaluated"] >= 20
    assert data["eligible_count"] > 0
    assert len(data["eligible_schemes"]) == data["eligible_count"]

    # Check that PM-KISAN or similar is returned with reasons and application link
    pm_kisan = next((s for s in data["eligible_schemes"] if "PM-KISAN" in s["scheme_name"] or "Kisan Samman" in s["scheme_name"]), None)
    assert pm_kisan is not None
    assert pm_kisan["is_eligible"] is True
    assert pm_kisan["application_link"] is not None
    assert pm_kisan["application_link"].startswith("http")
    assert len(pm_kisan["reasons"]) > 0
    assert "benefit" in pm_kisan and pm_kisan["benefit"] is not None


def test_frontend_cattle_rearer_flow(client):
    """
    Simulates a cattle rearer in Gujarat clicking the Cattle Rearer demo button.
    Verifies that KCC and Dairy Entrepreneurship schemes correctly match.
    """
    payload = {
        "land_size": 0.5,
        "income": 75000.0,
        "state": "Gujarat",
        "category": "OBC",
        "age": 42,
        "occupation": "Cattle Rearer",
        "gender": "Male"
    }
    resp = client.post("/eligibility-check", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["eligible_count"] > 0
    el_names = [s["scheme_name"] for s in data["eligible_schemes"]]
    # Cattle Rearer should match KCC and DEDS
    assert any("Kisan Credit Card" in n or "KCC" in n for n in el_names)
    assert any("Dairy" in n or "DEDS" in n for n in el_names)


def test_frontend_mixed_farming_and_landless_flow(client):
    """
    Tests:
    1. Mixed farming ('Farmer & Cattle Rearer') matches both crops and livestock schemes.
    2. Landless laborer (land_size=0.0) is disqualified from landholding schemes (PM-KISAN/PM-KMY).
    """
    # 1. Mixed farming
    mixed_payload = {
        "land_size": 1.5,
        "income": 90000.0,
        "state": "Gujarat",
        "category": "General",
        "age": 36,
        "occupation": "Farmer & Cattle Rearer",
        "gender": "Male"
    }
    resp_mixed = client.post("/eligibility-check", json=mixed_payload)
    assert resp_mixed.status_code == 200
    mixed_data = resp_mixed.json()
    mixed_names = [s["scheme_name"] for s in mixed_data["eligible_schemes"]]
    assert any("PM-KISAN" in n for n in mixed_names)
    assert any("Dairy" in n or "Livestock" in n for n in mixed_names)

    # 2. Landless applicant (0.0 ha)
    landless_payload = {
        "land_size": 0.0,
        "income": 40000.0,
        "state": "Gujarat",
        "category": "SC",
        "age": 30,
        "occupation": "Unskilled Worker",
        "gender": "Female"
    }
    resp_landless = client.post("/eligibility-check", json=landless_payload)
    assert resp_landless.status_code == 200
    landless_data = resp_landless.json()
    ineligible_names = [s["scheme_name"] for s in landless_data["ineligible_schemes"]]
    assert any("PM-KISAN" in n for n in ineligible_names)
    assert any("Maan Dhan" in n or "PM-KMY" in n for n in ineligible_names)


def test_frontend_chat_multilingual_flow(client):
    """
    Simulates user asking follow-up questions in the chat interface in 3 languages:
    1. English
    2. Gujarati
    3. Hindi
    """
    # 1. English Query
    en_payload = {
        "question": "How much financial assistance is given under PM KISAN?",
        "language": "English",
        "k": 3
    }
    resp_en = client.post("/ask", json=en_payload)
    assert resp_en.status_code == 200
    data_en = resp_en.json()
    assert "6000" in data_en["answer"] or "PM-KISAN" in data_en["answer"] or len(data_en["answer"]) > 20
    assert data_en["language"] == "English"
    assert len(data_en["retrieved_schemes"]) > 0

    # 2. Gujarati Query
    gu_payload = {
        "question": "પીએમ કિસાન યોજનામાં કેટલી આર્થિક સહાય મળે છે?",
        "language": "Gujarati",
        "k": 3
    }
    resp_gu = client.post("/ask", json=gu_payload)
    assert resp_gu.status_code == 200
    data_gu = resp_gu.json()
    assert data_gu["language"] == "Gujarati"
    assert len(data_gu["answer"]) > 10

    # 3. Hindi Query
    hi_payload = {
        "question": "पीएम किसान योजना में कितने रुपये की सहायता मिलती है?",
        "language": "Hindi",
        "k": 3
    }
    resp_hi = client.post("/ask", json=hi_payload)
    assert resp_hi.status_code == 200
    data_hi = resp_hi.json()
    assert data_hi["language"] == "Hindi"
    assert len(data_hi["answer"]) > 10


def test_frontend_profile_save_and_retrieve_flow(client):
    """
    Simulates saving the profile with phone number and retrieving it back.
    """
    test_phone = "9876500001"
    save_payload = {
        "phone_number": test_phone,
        "age": 36,
        "land_size": 2.0,
        "income": 110000.0,
        "state": "Gujarat",
        "category": "General",
        "occupation": "Farmer",
        "gender": "Male"
    }
    resp_save = client.post("/profile", json=save_payload)
    assert resp_save.status_code in (200, 201)
    
    resp_get = client.get(f"/profile/{test_phone}")
    assert resp_get.status_code == 200
    loaded = resp_get.json()
    assert loaded["phone_number"] == test_phone
    assert loaded["land_size"] == 2.0
    assert loaded["state"] == "Gujarat"


def test_frontend_schemes_directory_flow(client):
    """
    Simulates browsing the scheme explorer directory with Gujarat filter and text search.
    """
    # 1. Fetch Gujarat schemes
    resp = client.get("/schemes/list?state=Gujarat")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] > 0
    assert len(data["items"]) > 0

    # 2. Text search
    resp_search = client.get("/schemes/list?search=drip")
    assert resp_search.status_code == 200
    data_search = resp_search.json()
    assert data_search["total"] >= 1

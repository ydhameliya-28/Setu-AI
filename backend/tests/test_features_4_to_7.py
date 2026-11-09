"""
backend/tests/test_features_4_to_7.py - Unit tests for backend services and endpoints:
- Nearest CSC, KVK & Dealer Locator
- Live Mandi Bhav & Weather Advisory
- Scheme Application Deadline & Portal Window Alerts
"""

import pytest
from fastapi.testclient import TestClient
from backend.main import app
from backend.services.locator_service import LocatorService
from backend.services.mandi_weather_service import MandiWeatherService
from backend.routers.schemes import get_scheme_deadline_info

client = TestClient(app)


# ==========================================
# 1. Feature 5: Center Locator Tests
# ==========================================

def test_locator_service_direct_district():
    """Verify LocatorService returns KVK, CSCs, and dealers for Rajkot."""
    data = LocatorService.get_centers_by_district(district="Rajkot")
    assert data["district"] == "Rajkot"
    assert data["kvk"] is not None
    assert "Targhadia" in data["kvk"]["name"]
    assert len(data["csc_centers"]) >= 1
    assert len(data["authorized_dealers"]) >= 1
    assert len(data["authorized_dealers"]) >= 1


def test_locator_service_pincode_resolution():
    """Verify 384017 resolves to Mehsana district."""
    data = LocatorService.get_centers_by_district(pincode="384017")
    assert data["district"] == "Mehsana"
    assert "Ganpat" in data["kvk"]["name"] or "Mehsana" in data["kvk"]["name"]


def test_locator_api_endpoint():
    """Test GET /locator/centers endpoint."""
    response = client.get("/locator/centers?district=Rajkot")
    assert response.status_code == 200
    payload = response.json()
    assert payload["district"] == "Rajkot"
    assert "Targhadia" in payload["kvk"]["name"]
    assert len(payload["csc_centers"]) > 0
    assert len(payload["authorized_dealers"]) > 0


# ==========================================
# 3. Feature 6: Mandi & Weather Tests
# ==========================================

def test_mandi_service_returns_data():
    """Verify MandiWeatherService returns commodity prices for Rajkot APMC."""
    data = MandiWeatherService.get_mandi_prices(district="Rajkot")
    assert "Rajkot" in data["apmc_name"]
    assert len(data["commodities"]) >= 4
    crops = [c["crop_en"] for c in data["commodities"]]
    assert any("Cotton" in c for c in crops)
    assert any("Groundnut" in c for c in crops)


def test_get_all_33_districts_endpoint():
    """Verify /mandi/districts returns all-India cities catalog and supports state filtering."""
    # All India test
    response = client.get("/mandi/districts")
    assert response.status_code == 200
    all_cities = response.json()
    assert isinstance(all_cities, list)
    assert len(all_cities) >= 500
    assert any("Surat" in c for c in all_cities)
    assert any("Bhavnagar" in c for c in all_cities)
    assert any("Amreli" in c for c in all_cities)
    assert any("Pune" in c for c in all_cities)

    # State filter test: Gujarat
    guj_response = client.get("/mandi/districts?state=Gujarat")
    assert guj_response.status_code == 200
    guj_cities = guj_response.json()
    assert len(guj_cities) >= 33
    assert any("Surat" in c for c in guj_cities)
    assert any("Bhavnagar" in c for c in guj_cities)
    assert any("Amreli" in c for c in guj_cities)


def test_mandi_api_endpoint():
    """Test GET /mandi/prices endpoint."""
    response = client.get("/mandi/prices?district=Rajkot")
    assert response.status_code == 200
    payload = response.json()
    assert "Rajkot" in payload["apmc_name"]
    assert len(payload["commodities"]) > 0

    # Also verify other regional districts (Surat and Banaskantha)
    surat_res = client.get("/mandi/prices?district=Surat")
    assert surat_res.status_code == 200
    assert "Surat" in surat_res.json()["apmc_name"]

    bk_res = client.get("/mandi/prices?district=Banaskantha")
    assert bk_res.status_code == 200
    assert any("Potato" in c["crop_en"] for c in bk_res.json()["commodities"])


def test_weather_advisory_api_endpoint():
    """Test GET /weather/advisory endpoint."""
    response = client.get("/weather/advisory?district=Rajkot")
    assert response.status_code == 200
    payload = response.json()
    assert payload["district"] == "Rajkot"
    assert payload["temp_c"] > 0
    assert "PMFBY" in payload["pmfby_advisory_en"]
    assert len(payload["pmfby_advisory_gu"]) > 10
    assert len(payload["pmfby_advisory_hi"]) > 10


# ==========================================
# 4. Feature 7: Scheme Application Deadline & Alerts Tests
# ==========================================

def test_scheme_deadline_helper():
    """Verify deadline info helper identifies closing soon schemes and year round schemes."""
    tractor_info = get_scheme_deadline_info("i-Khedut Tractor Sahay")
    assert tractor_info["status"] == "closing_soon"
    assert tractor_info["days_left"] == 14
    assert "14" in tractor_info["badge_text_en"]

    kisan_info = get_scheme_deadline_info("PM-KISAN Samman Nidhi")
    assert kisan_info["status"] == "year_round"
    assert "Year-Round" in kisan_info["badge_text_en"]


def test_scheme_deadlines_api_endpoint():
    """Test GET /schemes/deadlines endpoint."""
    response = client.get("/schemes/deadlines")
    assert response.status_code == 200
    items = response.json()
    assert len(items) >= 5


def test_scheme_alert_subscribe_api_endpoint():
    """Test POST /schemes/alerts/subscribe endpoint."""
    payload = {
        "phone_number": "9876543210",
        "scheme_name": "i-Khedut Tractor Sahay Scheme",
        "alert_type": "portal_window"
    }
    response = client.post("/schemes/alerts/subscribe", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["phone_number"] in ["9876543210", "+919876543210"]
    assert "registered" in data["message"].lower() or "active" in data["message"].lower() or "dispatched" in data["message"].lower()


# ==========================================
# 5. Multilingual Translations Tests
# ==========================================




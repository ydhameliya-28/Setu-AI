"""
backend/tests/test_bugfix_regressions.py - Regression tests for security, auth, RAG,
location resolution, mandi contract, eligibility, and OCR fixes.
"""

import hmac
import hashlib
import json
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from backend.main import app
from backend.config import settings
from backend.auth import _b64url_encode, decode_access_token, generate_otp, verify_otp_detailed
from backend.services.indian_cities import parse_city_and_state
from backend.services.mandi_weather_service import MandiWeatherService
from backend.services.locator_service import LocatorService
from backend.services.ocr_service import OcrService
from backend.rag_chain import normalize_language
from backend.retriever import detect_target_state

client = TestClient(app)


def _sign_raw_jwt(payload: dict) -> str:
    h = _b64url_encode(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    p = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode())
    msg = f"{h}.{p}".encode()
    sig = _b64url_encode(hmac.new(settings.JWT_SECRET_KEY.encode(), msg, hashlib.sha256).digest())
    return f"{h}.{p}.{sig}"


def test_jwt_rejects_missing_or_zero_exp():
    bad_zero = _sign_raw_jwt({"sub": "1", "exp": 0})
    with pytest.raises(HTTPException) as exc:
        decode_access_token(bad_zero)
    assert exc.value.status_code == 401

    bad_missing = _sign_raw_jwt({"sub": "1"})
    with pytest.raises(HTTPException) as exc2:
        decode_access_token(bad_missing)
    assert exc2.value.status_code == 401


def test_otp_lockout_allows_valid_3rd_attempt_and_locks_on_3rd_wrong():
    phone = "9427011223"
    otp = generate_otp(phone, digits=4)
    ok1, msg1 = verify_otp_detailed(phone, "0000")
    assert ok1 is False and "2 attempt(s)" in msg1
    ok2, msg2 = verify_otp_detailed(phone, "1111")
    assert ok2 is False and "1 attempt(s)" in msg2
    # 3rd attempt with exact valid OTP must still succeed
    ok3, _ = verify_otp_detailed(phone, otp)
    assert ok3 is True

    # Now test lockout after 3 wrong guesses
    phone2 = "9427011224"
    generate_otp(phone2, digits=4)
    verify_otp_detailed(phone2, "0000")
    verify_otp_detailed(phone2, "1111")
    ok_lock, msg_lock = verify_otp_detailed(phone2, "2222")
    assert ok_lock is False
    assert "locked" in msg_lock.lower()


def test_production_blocks_otp_leaks_and_unverified_google_impersonation(monkeypatch):
    monkeypatch.setattr(settings, "IS_PRODUCTION", True)

    otp_resp = client.post("/auth/send-otp", json={"phone_number": "9427098765"})
    assert otp_resp.status_code == 200
    assert "otp" not in otp_resp.json()

    email_otp_resp = client.post("/auth/email/send-otp", json={"email": "kisan.verify@gmail.com"})
    assert email_otp_resp.status_code == 200
    assert "otp" not in email_otp_resp.json()

    google_resp = client.post(
        "/auth/google",
        json={"email": "victim.farmer@gmail.com", "full_name": "Attacker"},
    )
    assert google_resp.status_code == 401


def test_scheme_ingestion_and_sync_require_admin_auth():
    assert client.post("/schemes/sync").status_code == 401
    assert client.post("/schemes/ingest", json={"scheme_name": "Evil"}).status_code == 401


def test_indian_cities_exact_match_and_mandi_contract():
    assert parse_city_and_state("Puri") == ("Puri", "Odisha")
    assert parse_city_and_state("Sagar") == ("Sagar", "Madhya Pradesh")
    assert parse_city_and_state("Una") == ("Una", "Himachal Pradesh")

    city, state, guj_key = MandiWeatherService._resolve_city_info("Suratgarh")
    assert guj_key is None or state == "Gujarat"

    mandi = MandiWeatherService.get_mandi_prices(district="Rajkot")
    assert mandi.get("district") == "Rajkot"
    for item in mandi.get("commodities", []):
        assert item.get("trend") in ("up", "down", "neutral")

    loc = LocatorService.get_centers_by_district(district="Pune")
    assert "0281-" not in (loc.get("kvk", {}).get("phone") or "")


def test_language_normalization_and_state_detection():
    assert normalize_language("en-US") == "English"
    assert normalize_language("gu-IN") == "Gujarati"
    assert normalize_language("mr") == "Marathi"

    # Writing in Gujarati while residing in Maharashtra should keep fallback state
    detected = detect_target_state("મને ટ્રેક્ટર માટે કઈ સબસિડી મળે?", fallback_state="Maharashtra")
    assert detected == "Maharashtra"

    # Minimal valid 1x1 PNG for OCR Crop Doctor language normalization check
    import io
    from PIL import Image

    buf = io.BytesIO()
    Image.new("RGB", (32, 32), color=(40, 160, 40)).save(buf, format="PNG")
    res = OcrService.analyze_crop_or_soil(
        image_bytes=buf.getvalue(),
        filename="leaf.png",
        mode="crop_leaf",
        language="gu",
        crop_hint="Cotton",
    )
    assert res.language == "Gujarati"

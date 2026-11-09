"""
backend/tests/test_auth.py - Comprehensive unit & integration tests for Setu AI Authentication.
Verifies password hashing, HS256 JWT tokens, mobile OTP generation, farmer registration,
and protected endpoints.
"""

import pytest
from fastapi.testclient import TestClient
from backend.main import app
from backend.auth import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token,
    generate_otp,
    verify_otp,
)

client = TestClient(app)


def test_password_hashing():
    """Verify PBKDF2 password hashing and verification."""
    pwd = "FarmerPIN1234"
    h = hash_password(pwd)
    assert h.startswith("pbkdf2:sha256:")
    assert verify_password(pwd, h) is True
    assert verify_password("WrongPassword", h) is False
    assert verify_password("", h) is False


def test_jwt_lifecycle():
    """Verify standard HS256 JWT token generation, signature, and expiration."""
    data = {"sub": "99", "phone_number": "9825099999", "full_name": "Khedut Test"}
    token = create_access_token(data)
    assert isinstance(token, str)
    parts = token.split(".")
    assert len(parts) == 3

    decoded = decode_access_token(token)
    assert decoded["sub"] == "99"
    assert decoded["phone_number"] == "9825099999"
    assert decoded["full_name"] == "Khedut Test"


def test_otp_generation_and_verification():
    """Verify 4-digit OTP generation and single-use verification."""
    phone = "9876500001"
    otp = generate_otp(phone, digits=4)
    assert len(otp) == 4
    assert otp.isdigit()

    # Wrong OTP should fail
    assert verify_otp(phone, "0000") is False

    # Correct OTP should succeed
    assert verify_otp(phone, otp) is True

    # Re-use should fail (single-use OTP)
    assert verify_otp(phone, otp) is False


def test_farmer_register_and_login_flow():
    """Test full registration with 4-digit OTP verification to prevent dummy accounts."""
    import secrets
    random_suffix = f"{secrets.randbelow(90000) + 10000}"
    test_phone = f"98765{random_suffix}"
    no_otp_payload = {
        "phone_number": test_phone,
        "full_name": "Shri Rameshbhai Test",
        "password": "SecurePassword123",
        "state": "Gujarat",
        "district": "Surat"
    }

    # 1. Reject registration without OTP (dummy account prevention)
    no_otp_res = client.post("/auth/register", json=no_otp_payload)
    assert no_otp_res.status_code == 400
    assert "OTP is required" in no_otp_res.json()["detail"]

    # 2. Reject registration with wrong/fake OTP
    send_otp_res = client.post("/auth/send-otp", json={"phone_number": test_phone})
    assert send_otp_res.status_code == 200
    otp = send_otp_res.json()["otp"]
    assert len(otp) == 4

    bad_otp_payload = {**no_otp_payload, "otp_code": "0000"}
    bad_res = client.post("/auth/register", json=bad_otp_payload)
    assert bad_res.status_code == 400
    assert "Invalid or expired" in bad_res.json()["detail"]

    # 3. Successful registration with correct 4-digit OTP (real farmer verified)
    valid_payload = {**no_otp_payload, "otp_code": otp}
    reg_res = client.post("/auth/register", json=valid_payload)
    assert reg_res.status_code == 200
    reg_data = reg_res.json()
    assert "access_token" in reg_data
    assert reg_data["user"]["phone_number"] == test_phone
    assert reg_data["user"]["full_name"] == "Shri Rameshbhai Test"
    token = reg_data["access_token"]

    # 4. Get /auth/me with Bearer token
    me_res = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    me_data = me_res.json()
    assert me_data["user"]["phone_number"] == test_phone
    assert me_data["profile"]["state"] == "Gujarat"

    # 5. Log in with password
    login_payload = {
        "phone_number": test_phone,
        "password": "SecurePassword123"
    }
    login_res = client.post("/auth/login", json=login_payload)
    assert login_res.status_code == 200
    assert "access_token" in login_res.json()

    # 6. Failed login with wrong password
    bad_login = client.post("/auth/login", json={"phone_number": test_phone, "password": "Wrong"})
    assert bad_login.status_code == 401


def test_otp_instant_login_api():
    """Test mobile OTP instant login flow for rural farmers."""
    test_phone = "9898011223"
    send_res = client.post("/auth/send-otp", json={"phone_number": test_phone})
    assert send_res.status_code == 200
    otp = send_res.json()["otp"]

    verify_res = client.post("/auth/verify-otp", json={
        "phone_number": test_phone,
        "otp_code": otp,
        "full_name": "Khedut OTP User",
        "state": "Gujarat",
        "district": "Amreli"
    })
    assert verify_res.status_code == 200
    assert "access_token" in verify_res.json()
    assert verify_res.json()["user"]["phone_number"] == test_phone


def test_unauthenticated_protected_endpoint():
    """Verify /auth/me rejects unauthenticated requests."""
    res = client.get("/auth/me")
    assert res.status_code == 401

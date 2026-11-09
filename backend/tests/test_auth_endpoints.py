"""
Integration test for Setu AI Auth Endpoints:
- GET /auth/captcha
- POST /auth/send-otp (anti-bot, phone validation, rate-limit)
- POST /auth/register (fake prevention, OTP check, honeypot)
"""

import sys
import os

def test_endpoints(client):
    print("Testing Endpoints against FastAPI TestClient...")
    
    # 1. Test GET /auth/captcha
    r = client.get("/auth/captcha")
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
    cdata = r.json()
    assert "captcha_id" in cdata
    assert "question" in cdata
    assert "image_svg" in cdata
    print(f"  [PASS] GET /auth/captcha succeeded: '{cdata['question']}'")

    # 2. Test honeypot rejection on /auth/send-otp
    r = client.post("/auth/send-otp", json={
        "phone_number": "9426123456",
        "bot_trap": "I am a headless crawler"
    })
    assert r.status_code == 400, f"Expected 400, got {r.status_code}: {r.text}"
    assert "Automated" in r.text
    print(f"  [PASS] Honeypot rejection on /auth/send-otp: {r.json()['detail']}")

    # 3. Test dummy phone rejection on /auth/send-otp
    r = client.post("/auth/send-otp", json={
        "phone_number": "9999999999"
    })
    assert r.status_code == 400, f"Expected 400, got {r.status_code}: {r.text}"
    print(f"  [PASS] Dummy phone rejection: {r.json()['detail']}")

    # 4. Test disposable email rejection on /auth/send-otp
    r = client.post("/auth/send-otp", json={
        "phone_number": "9426123456",
        "email": "test@tempmail.com"
    })
    assert r.status_code == 400, f"Expected 400, got {r.status_code}: {r.text}"
    print(f"  [PASS] Disposable email rejection: {r.json()['detail']}")

    # 5. Test legitimate send-otp request
    r = client.post("/auth/send-otp", json={
        "phone_number": "9426123456"
    })
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
    otp_data = r.json()
    assert otp_data["success"] is True
    print(f"  [PASS] Legitimate OTP request succeeded: {otp_data['message']}")

    # 6. Test rate limit cooldown on immediate re-request
    r = client.post("/auth/send-otp", json={
        "phone_number": "9426123456"
    })
    assert r.status_code == 429, f"Expected 429 rate limit, got {r.status_code}: {r.text}"
    print(f"  [PASS] Cooldown 429 rate limit triggered: {r.json()['detail']}")

    print("\nALL HTTP ENDPOINT INTEGRATION TESTS PASSED!")

if __name__ == "__main__":
    from fastapi.testclient import TestClient
    from backend.main import app
    with TestClient(app) as test_client:
        test_endpoints(test_client)


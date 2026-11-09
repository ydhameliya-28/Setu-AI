"""
backend/tests/test_whatsapp.py - Tests for WhatsApp Bot webhook (Twilio, Meta Cloud API, simulation).
"""

from fastapi import status


def test_whatsapp_webhook_verification():
    from backend.main import app
    from fastapi.testclient import TestClient
    client = TestClient(app)

    # Valid Meta challenge
    resp = client.get("/whatsapp/webhook?hub.mode=subscribe&hub.challenge=test_challenge_123&hub.verify_token=setu_ai_webhook_token")
    assert resp.status_code == status.HTTP_200_OK
    assert resp.text == "test_challenge_123"

    # Invalid token
    bad_resp = client.get("/whatsapp/webhook?hub.mode=subscribe&hub.challenge=test_challenge_123&hub.verify_token=wrong_token")
    assert bad_resp.status_code == status.HTTP_403_FORBIDDEN


def test_whatsapp_simulate_greeting(client):
    payload = {
        "from_number": "+919876543210",
        "message": "Namaste",
        "sender_name": "Rameshbhai"
    }
    resp = client.post("/whatsapp/simulate", json=payload)
    assert resp.status_code == status.HTTP_200_OK
    data = resp.json()
    assert data["detected_intent"] == "greeting"
    assert "Setu AI" in data["reply_text"]
    assert "1800-180-1551" in data["reply_text"]


def test_whatsapp_simulate_gujarati_tractor_query(client):
    payload = {
        "from_number": "+919876543210",
        "message": "મને ટ્રેક્ટર ખરીદવા માટે સબસિડી કેવી રીતે મળે?",
        "sender_name": "Kishorbhai"
    }
    resp = client.post("/whatsapp/simulate", json=payload)
    assert resp.status_code == status.HTTP_200_OK
    data = resp.json()
    assert data["language"] == "Gujarati"
    assert "i-Khedut" in data["reply_text"] or "ટ્રેક્ટર" in data["reply_text"]
    assert "1800-180-1551" in data["reply_text"]


def test_whatsapp_simulate_eligibility_query(client):
    payload = {
        "from_number": "+919876543210",
        "message": "eligibility 1.5 ha Gujarat",
        "sender_name": "Farmer"
    }
    resp = client.post("/whatsapp/simulate", json=payload)
    assert resp.status_code == status.HTTP_200_OK
    data = resp.json()
    assert data["detected_intent"] == "eligibility_check"
    assert "You qualify for" in data["reply_text"]
    assert "1800-180-1551" in data["reply_text"]


def test_whatsapp_twilio_webhook_twiml(client):
    # Twilio sends application/x-www-form-urlencoded
    form_data = {
        "From": "whatsapp:+919876543210",
        "Body": "પીએમ કિસાન યોજના",
        "ProfileName": "Kisan"
    }
    resp = client.post("/whatsapp/webhook", data=form_data)
    assert resp.status_code == status.HTTP_200_OK
    assert "application/xml" in resp.headers["content-type"]
    assert "<Response>" in resp.text
    assert "<Message>" in resp.text
    assert "1800-180-1551" in resp.text


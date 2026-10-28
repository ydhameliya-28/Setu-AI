"""
backend/tests/test_ask.py - Tests for /ask RAG endpoint in English, Hindi, and Gujarati.
"""

from fastapi import status


def test_ask_english_query(client):
    payload = {
        "question": "How much financial support is given under PM-KISAN?",
        "language": "English"
    }
    response = client.post("/ask", json=payload)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "answer" in data
    assert len(data["answer"]) > 50
    assert data["language"] == "English"
    assert data["primary_scheme"] is not None
    assert len(data["retrieved_schemes"]) > 0


def test_ask_gujarati_query(client):
    payload = {
        "question": "મને ટ્રેક્ટર ખરીદવા માટે કઈ યોજનામાં સબસિડી મળશે?"
    }
    response = client.post("/ask", json=payload)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["language"] == "Gujarati"
    assert "ખેડૂત" in data["answer"] or "યોજના" in data["answer"]
    assert len(data["retrieved_schemes"]) > 0


def test_ask_hindi_query(client):
    payload = {
        "question": "सोलर पंप लगाने के लिए सरकारी योजना कौन सी है?"
    }
    response = client.post("/ask", json=payload)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["language"] == "Hindi"
    assert "किसान" in data["answer"] or "योजना" in data["answer"]


def test_ask_get_endpoint(client):
    response = client.get("/ask?question=What+is+Kisan+Credit+Card")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "answer" in data
    assert "primary_scheme" in data


def test_ask_empty_question_validation(client):
    payload = {"question": "   "}
    response = client.post("/ask", json=payload)
    assert response.status_code == 422
    assert "validation" in response.json()["error"].lower()

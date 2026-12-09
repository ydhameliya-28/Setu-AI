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


def test_ask_language_code_normalization(client):
    # Test 'gu' normalization
    resp_gu = client.post("/ask", json={
        "question": "ગુજરાતના ખેડૂતો માટે કઈ સહાય યોજના છે?",
        "language": "gu"
    })
    assert resp_gu.status_code == status.HTTP_200_OK
    data_gu = resp_gu.json()
    assert data_gu["language"] == "Gujarati"
    assert "નમસ્તે ખેડૂત મિત્ર" in data_gu["answer"]

    # Test 'hi' normalization
    resp_hi = client.post("/ask", json={
        "question": "किसान क्रेडिट कार्ड कैसे मिलता है?",
        "language": "hi"
    })
    assert resp_hi.status_code == status.HTTP_200_OK
    data_hi = resp_hi.json()
    assert data_hi["language"] == "Hindi"
    assert "नमस्ते किसान भाई" in data_hi["answer"]


def test_ask_gujarati_bhavnagar_tractor_returns_gujarat_tractor_not_other_states(client):
    payload = {
        "question": "મારે એ ટ્રેક્ટર લેવું છે અને હું ભાવનગરમાં રહું છું ગુજરાત રાજ્યમાં આવેલું છે તો મને કઈ સ્કીમ લાગુ પડે તો તેની જાણકારી દે અને તે સ્કીમમાં મને કેટલો બેનિફિટ પણ થાય તે પણ મને કે",
        "language": "Gujarati",
    }
    response = client.post("/ask", json=payload)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["language"] == "Gujarati"
    primary = (data.get("primary_scheme") or "").lower()
    assert "gujarat" in primary or "tractor" in primary or "mechanization" in primary
    assert "40%" in data["answer"] or "45,000" in data["answer"]
    assert "mizoram" not in data["answer"].lower()
    assert "nagaland" not in data["answer"].lower()
    for scheme in data.get("retrieved_schemes", []):
        st = (scheme.get("state") or "").lower()
        assert st in ("gujarat", "all india", "central")


def test_ask_marathi_and_punjabi_localization(client):
    resp_mr = client.post("/ask", json={
        "question": "मला ट्रॅक्टर सबसिडी योजना महाराष्ट्र बद्दल माहिती हवी आहे",
        "language": "Marathi",
    })
    assert resp_mr.status_code == status.HTTP_200_OK
    d_mr = resp_mr.json()
    assert d_mr["language"] == "Marathi"
    assert "tractor" in (d_mr.get("primary_scheme") or "").lower() or "mechanization" in (d_mr.get("primary_scheme") or "").lower()
    assert "maharashtra" in (d_mr.get("retrieved_schemes", [{}])[0].get("state") or "").lower() or "all india" in (d_mr.get("retrieved_schemes", [{}])[0].get("state") or "").lower()

    resp_guj_kisan = client.post("/ask", json={
        "question": "PM KISAN yojana ma ketli sahay male chhe?",
        "language": "Gujarati",
    })
    assert resp_guj_kisan.status_code == status.HTTP_200_OK
    d_pk = resp_guj_kisan.json()
    assert "pm-kisan" in (d_pk.get("primary_scheme") or "").lower() or "samman nidhi" in (d_pk.get("primary_scheme") or "").lower()


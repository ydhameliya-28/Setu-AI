"""
backend/tests/test_ocr.py - Tests for AI Document Scanner (7/12 land records and Aadhaar).
"""

import io
from PIL import Image
from fastapi import status


def _create_test_image(color=(255, 255, 255), size=(300, 200)) -> bytes:
    img = Image.new("RGB", size, color=color)
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def test_ocr_scan_7_12_land_record(client):
    img_bytes = _create_test_image()
    files = {"file": ("gujarat_7_12_satbara.jpg", img_bytes, "image/jpeg")}
    
    resp = client.post("/ocr/scan-document", files=files)
    assert resp.status_code == status.HTTP_200_OK
    data = resp.json()
    assert data["success"] is True
    assert data["document_type"] == "gujarat_7_12"
    assert data["land_size_ha"] is not None
    assert data["land_size_ha"] > 0.0
    assert data["district"] == "Rajkot"
    assert data["state"] == "Gujarat"
    assert "7/12" in data["extracted_summary"] or "Record" in data["extracted_summary"]


def test_ocr_scan_aadhaar_card(client):
    img_bytes = _create_test_image()
    files = {"file": ("aadhaar_card_scan.jpg", img_bytes, "image/jpeg")}
    
    resp = client.post("/ocr/scan-document", files=files)
    assert resp.status_code == status.HTTP_200_OK
    data = resp.json()
    assert data["success"] is True
    assert data["document_type"] == "aadhaar"
    assert data["age"] is not None
    assert data["age"] > 18
    assert data["farmer_name"] is not None
    assert data["gender"] == "Male"


def test_ocr_scan_empty_file_validation(client):
    files = {"file": ("empty.jpg", b"", "image/jpeg")}
    resp = client.post("/ocr/scan-document", files=files)
    assert resp.status_code == status.HTTP_400_BAD_REQUEST


def test_analyze_crop_leaf_diagnosis_and_scheme_links(client):
    img_bytes = _create_test_image(color=(180, 110, 60))
    files = {"file": ("cotton_leaf_blight.jpg", img_bytes, "image/jpeg")}
    data = {"mode": "crop_leaf", "language": "Marathi", "crop_hint": "Cotton"}

    resp = client.post("/api/v1/ocr/analyze-crop-soil", files=files, data=data)
    assert resp.status_code == status.HTTP_200_OK
    body = resp.json()
    assert body["success"] is True
    assert body["analysis_mode"] == "crop_leaf"
    assert body["language"] == "Marathi"
    assert body["crop_or_sample_name"] == "Cotton"
    assert len(body["action_steps"]) >= 2
    assert len(body["recommended_schemes"]) >= 2
    assert any("PMFBY" in s["scheme_name"] for s in body["recommended_schemes"])


def test_analyze_soil_health_card_metrics(client):
    img_bytes = _create_test_image(color=(240, 240, 235))
    files = {"file": ("soil_health_card_report.jpg", img_bytes, "image/jpeg")}
    data = {"mode": "soil_health_card", "language": "English"}

    resp = client.post("/ocr/analyze-crop-soil", files=files, data=data)
    assert resp.status_code == status.HTTP_200_OK
    body = resp.json()
    assert body["success"] is True
    assert body["analysis_mode"] == "soil_health_card"
    assert body["soil_metrics"] is not None
    assert body["soil_metrics"]["ph"]
    assert any("Soil Health Card" in s["scheme_name"] for s in body["recommended_schemes"])


def test_analyze_crop_soil_rejects_invalid_mode_and_empty_file(client):
    img_bytes = _create_test_image()
    bad_mode = client.post(
        "/api/v1/ocr/analyze-crop-soil",
        files={"file": ("leaf.jpg", img_bytes, "image/jpeg")},
        data={"mode": "invalid_mode"},
    )
    assert bad_mode.status_code == status.HTTP_400_BAD_REQUEST

    empty_file = client.post(
        "/api/v1/ocr/analyze-crop-soil",
        files={"file": ("empty.jpg", b"", "image/jpeg")},
        data={"mode": "auto"},
    )
    assert empty_file.status_code == status.HTTP_400_BAD_REQUEST


def test_analyze_crop_soil_all_11_languages_localized(client):
    """Ensure healthy/blight leaf and soil card responses localize cleanly in Gujarati and all regional languages."""
    healthy_img = _create_test_image(color=(40, 175, 45))
    languages = [
        "Gujarati", "Hindi", "Marathi", "Punjabi", "Bengali",
        "Telugu", "Tamil", "Kannada", "Malayalam", "Odia",
    ]
    for lang in languages:
        resp = client.post(
            "/api/v1/ocr/analyze-crop-soil",
            files={"file": ("healthy_leaf.jpg", healthy_img, "image/jpeg")},
            data={"mode": "crop_leaf", "language": lang},
        )
        assert resp.status_code == status.HTTP_200_OK
        body = resp.json()
        assert body["severity"] == "Healthy"
        # None of these fields should leak default English on regional selections
        assert "No Major Disease" not in body["condition_detected"], f"English leak for {lang}"
        assert "Regular" not in body["summary"] and "Leaf coloration appears" not in body["summary"], f"English summary leak for {lang}"
        assert "Verify dosage" not in body["helpline_note"], f"English helpline leak for {lang}"
        if lang in ("Gujarati", "Hindi", "Marathi"):
            assert "Pradhan Mantri" not in body["recommended_schemes"][0]["scheme_name"]




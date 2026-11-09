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


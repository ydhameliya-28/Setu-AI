"""
backend/routers/ocr.py - Endpoints for AI document scanning (Gujarat 7/12 land records and Aadhaar).
"""

from typing import Optional
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status
from backend.services.ocr_service import OcrService
from backend.models.schemas import DocScanResponse, CropSoilAnalysisResponse
from backend.security import validate_uploaded_image
from backend.config import settings

router = APIRouter(prefix="/ocr", tags=["AI Document Scanner"])


@router.post(
    "/scan-document",
    response_model=DocScanResponse,
    status_code=status.HTTP_200_OK,
    summary="Scan 7/12 Land Record or Aadhaar Card",
    description=(
        "Uploads a photo of a Gujarat 7/12 land record, 8-A khata extract, or Aadhaar card. "
        "Extracts land size in hectares, district, taluka, village, survey number, and farmer details for auto-fill."
    )
)
async def scan_document(
    file: UploadFile = File(...)
):
    try:
        content = await file.read()
        
        # Enforce security validation (file size limits, magic bytes, valid image format)
        is_valid, validation_err = validate_uploaded_image(
            file_bytes=content,
            filename=file.filename or "document.jpg",
            max_size_mb=settings.MAX_UPLOAD_SIZE_MB
        )
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=validation_err
            )

        result = OcrService.scan_document(
            image_bytes=content,
            filename=file.filename or "document.jpg"
        )
        return result
    except HTTPException:
        raise
    except Exception as e:
        detail_msg = "Document scanning failed. Please try a clearer image." if settings.IS_PRODUCTION else f"Document scanning failed: {str(e)}"
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=detail_msg
        )


@router.post(
    "/analyze-crop-soil",
    response_model=CropSoilAnalysisResponse,
    status_code=status.HTTP_200_OK,
    summary="Analyze Crop Leaf Photo or Soil Health Card",
    description=(
        "Uploads a photo of a crop leaf (pest/disease symptoms) or a Soil Health Card report. "
        "Returns structured diagnosis, action steps, and matching government subsidy schemes."
    ),
)
async def analyze_crop_or_soil(
    file: UploadFile = File(...),
    mode: str = Form("auto"),
    language: str = Form("English"),
    crop_hint: Optional[str] = Form(None),
):
    normalized_mode = (mode or "auto").strip().lower()
    if normalized_mode not in ("auto", "crop_leaf", "soil_health_card"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="mode must be one of: auto, crop_leaf, soil_health_card",
        )

    try:
        content = await file.read()
        is_valid, validation_err = validate_uploaded_image(
            file_bytes=content,
            filename=file.filename or "sample.jpg",
            max_size_mb=settings.MAX_UPLOAD_SIZE_MB,
        )
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=validation_err,
            )

        return OcrService.analyze_crop_or_soil(
            image_bytes=content,
            filename=file.filename or "sample.jpg",
            mode=normalized_mode,
            language=language,
            crop_hint=crop_hint,
        )
    except HTTPException:
        raise
    except Exception as e:
        detail_msg = "Crop & soil analysis failed. Please try again." if settings.IS_PRODUCTION else f"Crop & soil analysis failed: {str(e)}"
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=detail_msg
        )


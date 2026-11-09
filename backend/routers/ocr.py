"""
backend/routers/ocr.py - Endpoints for AI document scanning (Gujarat 7/12 land records and Aadhaar).
"""

from fastapi import APIRouter, UploadFile, File, HTTPException, status
from backend.services.ocr_service import OcrService
from backend.models.schemas import DocScanResponse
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
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Document scanning failed: {str(e)}"
        )


"""
backend/routers/rag.py - Multilingual RAG answering endpoint (/ask).
"""

from typing import Optional
from fastapi import APIRouter, Query, status
try:
    import faiss  # Preload native SWIG DLL on main thread to avoid AnyIO worker-thread init crashes on Windows
except Exception:
    faiss = None
from backend.services.rag_service import RagService
from backend.models.schemas import AskRequest, AskResponse

router = APIRouter(tags=["RAG Assistant"])


@router.post(
    "/ask",
    response_model=AskResponse,
    status_code=status.HTTP_200_OK,
    summary="Ask a question about government schemes",
    description=(
        "Retrieves relevant official scheme chunks from the FAISS vector database and "
        "generates an accurate, empathetic response in the question's language (English, Hindi, or Gujarati)."
    )
)
def ask_question(payload: AskRequest):
    return RagService.answer(payload)


@router.get(
    "/ask",
    response_model=AskResponse,
    status_code=status.HTTP_200_OK,
    summary="Ask a question via GET (convenience endpoint)",
    description="Allows testing /ask directly via URL query parameters."
)
def ask_question_get(
    question: str = Query(..., min_length=2, description="Farmer's query"),
    language: Optional[str] = Query(None, description="Language override: 'English', 'Hindi', or 'Gujarati'"),
    k: int = Query(3, ge=1, le=10, description="Number of context chunks to retrieve")
):
    request = AskRequest(question=question, language=language, k=k)
    return RagService.answer(request)

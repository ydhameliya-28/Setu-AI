"""
backend/services/rag_service.py - Service layer for RAG answer generation.
"""

import logging
from typing import Optional
from fastapi import HTTPException, status
from backend.rag_chain import answer_question
from backend.models.schemas import AskRequest, AskResponse, RetrievedSchemeInfo

logger = logging.getLogger("setu_ai.rag_service")


class RagService:
    @staticmethod
    def answer(request: AskRequest) -> AskResponse:
        """
        Executes the multilingual RAG answer generation pipeline:
        1. Retrieves relevant scheme chunks from FAISS vector store.
        2. Grounds Gemini LLM (or offline generator fallback) to produce farmer-friendly response.
        3. Formats response with matched schemes and metadata.
        """
        try:
            result = answer_question(
                question=request.question,
                k=request.k or 3,
                language_override=request.language
            )

            retrieved = []
            for s in result.get("retrieved_schemes", []):
                retrieved.append(
                    RetrievedSchemeInfo(
                        scheme_name=s.get("scheme_name"),
                        department=s.get("department"),
                        state=s.get("state"),
                        application_link=s.get("application_link")
                    )
                )

            return AskResponse(
                question=result.get("question", request.question),
                answer=result.get("answer", ""),
                language=result.get("language", "English"),
                primary_scheme=result.get("primary_scheme"),
                retrieved_schemes=retrieved,
                sources_count=len(result.get("source_chunks", []))
            )

        except Exception as e:
            logger.error(f"Error executing RAG pipeline for query '{request.question}': {e}", exc_info=True)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to generate answer for your query: {str(e)}"
            )

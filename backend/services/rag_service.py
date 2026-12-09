"""
backend/services/rag_service.py - Service layer for RAG answer generation.
"""

import logging
from typing import Optional
from fastapi import HTTPException, status
from backend.rag_chain import answer_question, detect_language, normalize_language
from backend.models.schemas import AskRequest, AskResponse, RetrievedSchemeInfo
from backend.security import detect_prompt_injection, SAFE_INJECTION_RESPONSE

logger = logging.getLogger("setu_ai.rag_service")


class RagService:
    @staticmethod
    def answer(request: AskRequest) -> AskResponse:
        """
        Executes the multilingual RAG answer generation pipeline:
        1. Checks security guardrails for prompt injection / jailbreak attempts.
        2. Retrieves relevant scheme chunks from FAISS vector store.
        3. Grounds Gemini LLM (or offline generator fallback) to produce farmer-friendly response.
        4. Formats response with matched schemes and metadata.
        """
        # Security Guardrail: Check for adversarial prompt injection / system override
        is_injection, reason = detect_prompt_injection(request.question)
        if is_injection:
            logger.warning(f"Adversarial prompt injection blocked: '{request.question[:60]}...' ({reason})")
            user_lang = normalize_language(request.language) if request.language else detect_language(request.question)
            safe_msg = SAFE_INJECTION_RESPONSE.get(user_lang, SAFE_INJECTION_RESPONSE["English"])
            return AskResponse(
                question=request.question,
                answer=safe_msg,
                language=user_lang,
                primary_scheme=None,
                retrieved_schemes=[],
                sources_count=0
            )

        try:
            result = answer_question(
                question=request.question,
                k=request.k or 3,
                language_override=request.language,
                user_state=request.user_state,
                user_district=request.user_district,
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
                detail="Unable to generate a response right now. Please try again shortly."
            )

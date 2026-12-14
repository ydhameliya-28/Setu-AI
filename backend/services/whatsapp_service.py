"""
backend/services/whatsapp_service.py - WhatsApp Bot service layer for Setu AI.
Handles inbound messages from WhatsApp (Twilio or Meta Cloud API), detects farmer intent,
executes Multilingual RAG or Eligibility checks, and formats WhatsApp-friendly replies.
"""

import re
import os
import logging
from typing import Dict, Any, Optional
from backend.services.rag_service import RagService
from backend.models.schemas import AskRequest, EligibilityCheckRequest
from backend.services.eligibility_service import EligibilityService
from backend.database import get_session_factory

logger = logging.getLogger("setu_ai.whatsapp_service")


class WhatsAppService:
    @staticmethod
    def _clean_for_whatsapp(text: str) -> str:
        """
        Formats markdown text cleanly for WhatsApp (ensures *bold*, bullet points, no HTML).
        """
        if not text:
            return ""
        # Remove raw HTML tags if any
        t = re.sub(r'<[^>]+>', '', text)
        # Ensure single empty line between sections
        t = re.sub(r'\n{3,}', '\n\n', t)
        return t.strip()

    @classmethod
    def process_message(
        cls,
        message: str,
        from_number: str = "+919876543210",
        sender_name: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Processes an incoming WhatsApp message and returns a tailored reply.
        """
        clean_msg = (message or "").strip()
        msg_lower = clean_msg.lower()

        # Check for greeting
        if msg_lower in ["hi", "hello", "namaste", "kem cho", "નમસ્તે", "કેમ છો", "नमस्ते", "start"]:
            name_part = f" {sender_name}" if sender_name else ""
            reply = (
                f"🌾 *નમસ્તે{name_part}! Welcome to Setu AI (સેતુ / सेतु)* 🌾\n\n"
                "I am your official agricultural scheme assistant for Gujarat and Central government schemes.\n\n"
                "👉 *How can I help you today?*\n"
                "1. Ask any scheme question (e.g. *'ટ્રેક્ટર સબસિડી'*, *'PM KISAN installment'*, *'सोलर पंप योजना'*)\n"
                "2. Check your eligibility (type: *'eligibility 1.5 ha Gujarat'* or *'પાત્રતા'*)\n"
                "3. Documents required for any scheme\n\n"
                "📞 *Kisan Helpline:* 1800-180-1551 (Toll-Free)"
            )
            return {
                "to_number": from_number,
                "reply_text": reply,
                "detected_intent": "greeting",
                "language": "Gujarati" if any(k in msg_lower for k in ["નમસ્તે", "કેમ"]) else "English"
            }

        # Check for eligibility check keywords
        if any(k in msg_lower for k in ["eligibility", "પાત્રતા", "पात्रता", "check scheme", "qualify"]):
            # Extract land size only when accompanied by a land unit (avoid matching years like 2026)
            land_match = re.search(r'(\d+(?:\.\d+)?)\s*(ha|hectares?|એકર|acres?|વિઘા|vigha|bigha)\b', msg_lower)
            if land_match:
                val = float(land_match.group(1))
                unit = (land_match.group(2) or "").lower()
                if "acre" in unit or "એકર" in unit:
                    val = round(val / 2.47105, 2)
                elif "vigha" in unit or "વિઘા" in unit or "bigha" in unit:
                    val = round(val / 6.25, 2)
                land_size = val if 0.0 <= val <= 50.0 else 1.5
            else:
                land_size = 1.5

            session_factory = get_session_factory()
            db = session_factory()
            try:
                req = EligibilityCheckRequest(
                    land_size=land_size,
                    income=95000.0,
                    state="Gujarat",
                    category="OBC",
                    age=38,
                    occupation="Farmer",
                    gender="Male"
                )
                res = EligibilityService.check_eligibility(req, db)
                top_schemes = res.eligible_schemes[:4]

                lines = [
                    f"🌾 *Setu AI - Your Scheme Eligibility Check*",
                    f"Farmer: Gujarat | Landholding: *{land_size} ha* | Occupation: *Farmer*\n",
                    f"✅ *You qualify for {res.eligible_count} Government Schemes!*\n",
                    "*Top Recommended Schemes:*"
                ]
                for idx, sch in enumerate(top_schemes, start=1):
                    s_name = sch.scheme_name
                    s_benefit = sch.benefit[:120] if sch.benefit else "Financial assistance available"
                    s_link = sch.application_link or "https://ikhedut.gujarat.gov.in/"
                    lines.append(f"{idx}. *{s_name}*")
                    lines.append(f"   💰 {s_benefit}...")
                    lines.append(f"   🌐 Apply: {s_link}\n")

                lines.append("📞 For offline assistance, call Kisan Helpline: *1800-180-1551*.")
                reply = "\n".join(lines)
                return {
                    "to_number": from_number,
                    "reply_text": reply,
                    "detected_intent": "eligibility_check",
                    "language": "English"
                }
            finally:
                db.close()

        # Guard empty or <2 character messages cleanly before RAG AskRequest(min_length=2)
        if len(clean_msg) < 2:
            return {
                "to_number": from_number,
                "reply_text": (
                    "🌾 *Setu AI Farmer Assistant*\n\n"
                    "Please send a question (at least 2 characters) about PM-KISAN, Tractor/Solar subsidy, "
                    "or say *Hi* for quick options.\n📞 Helpline: *1800-180-1551*"
                ),
                "detected_intent": "greeting",
                "language": "English",
            }

        # Default: Process as RAG Multilingual Query
        try:
            rag_req = AskRequest(question=clean_msg, k=2)
            rag_res = RagService.answer(rag_req)
            ans = rag_res.answer

            reply_text = cls._clean_for_whatsapp(ans)
            # Add WhatsApp footer
            reply_text += (
                "\n\n----------------------------\n"
                "🌾 *Setu AI (સેતુ / सेतु)* — Agritech Scheme Assistant\n"
                "📞 Kisan Call Center: *1800-180-1551* (Toll-Free)\n"
                "🌐 Official Gujarat Portal: https://ikhedut.gujarat.gov.in/"
            )

            return {
                "to_number": from_number,
                "reply_text": reply_text,
                "detected_intent": "rag_query",
                "language": rag_res.language
            }
        except Exception as e:
            logger.error(f"WhatsApp RAG error for query '{clean_msg}': {e}")
            fallback = (
                "🌾 *Setu AI Alert*\n\n"
                "માફ કરશો ખેડૂત મિત્ર, તમારી વિનંતી પ્રોસેસ કરવામાં ક્ષતિ આવી છે.\n"
                "કૃપા કરીને કિસાન હેલ્પલાઇન *1800-180-1551* પર સંપર્ક કરો અથવા નવો પ્રશ્ન પૂછો."
            )
            return {
                "to_number": from_number,
                "reply_text": fallback,
                "detected_intent": "error_fallback",
                "language": "Gujarati"
            }


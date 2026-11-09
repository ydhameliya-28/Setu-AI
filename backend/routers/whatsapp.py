"""
backend/routers/whatsapp.py - WhatsApp Bot webhook and messaging endpoints.
Supports Twilio Webhook (TwiML), Meta WhatsApp Cloud API, and simulation endpoints.
"""

import os
import xml.sax.saxutils
from typing import Optional, Dict, Any
from fastapi import APIRouter, Request, Response, Query, Form, status
from fastapi.responses import JSONResponse, Response
from backend.services.whatsapp_service import WhatsAppService
from backend.models.schemas import WhatsAppIncomingMessage, WhatsAppReplyResponse

router = APIRouter(prefix="/whatsapp", tags=["WhatsApp Bot"])


@router.get(
    "/webhook",
    summary="Meta WhatsApp Cloud API Webhook Verification",
    description="Verifies webhook callback URL challenge for Meta WhatsApp Business Cloud API."
)
def verify_meta_webhook(
    hub_mode: Optional[str] = Query(None, alias="hub.mode"),
    hub_challenge: Optional[str] = Query(None, alias="hub.challenge"),
    hub_verify_token: Optional[str] = Query(None, alias="hub.verify_token")
):
    expected_token = os.getenv("WHATSAPP_VERIFY_TOKEN", "setu_ai_webhook_token")
    if hub_mode == "subscribe" and hub_verify_token == expected_token:
        return Response(content=hub_challenge or "OK", media_type="text/plain")
    return JSONResponse(
        status_code=status.HTTP_403_FORBIDDEN,
        content={"error": "Verification token mismatch or invalid mode."}
    )


@router.post(
    "/webhook",
    summary="WhatsApp Inbound Webhook (Twilio / Meta)",
    description=(
        "Receives inbound WhatsApp messages from farmers via Twilio Form Data or Meta Cloud API JSON. "
        "Returns TwiML XML for Twilio or JSON for Meta."
    )
)
async def handle_whatsapp_webhook(request: Request):
    content_type = request.headers.get("content-type", "")

    # 1. Twilio Webhook Format (application/x-www-form-urlencoded)
    if "application/x-www-form-urlencoded" in content_type:
        form_data = await request.form()
        from_number = str(form_data.get("From", "whatsapp:+919876543210"))
        body = str(form_data.get("Body", ""))
        profile_name = form_data.get("ProfileName")

        result = WhatsAppService.process_message(
            message=body,
            from_number=from_number,
            sender_name=profile_name
        )
        reply_text = result.get("reply_text", "")
        escaped_reply = xml.sax.saxutils.escape(reply_text)

        # Return standard TwiML XML for Twilio WhatsApp
        xml_content = (
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<Response>\n'
            f'    <Message>{escaped_reply}</Message>\n'
            '</Response>'
        )
        return Response(content=xml_content, media_type="application/xml")

    # 2. Meta WhatsApp Cloud API / Direct JSON
    try:
        json_data = await request.json()
    except Exception:
        json_data = {}

    # Check for Meta Cloud API nested structure
    message_text = ""
    from_num = "+919876543210"
    sender = None

    if "entry" in json_data:
        try:
            entry = json_data["entry"][0]
            change = entry["changes"][0]["value"]
            if "messages" in change and len(change["messages"]) > 0:
                msg = change["messages"][0]
                from_num = msg.get("from", from_num)
                message_text = msg.get("text", {}).get("body", "")
            if "contacts" in change and len(change["contacts"]) > 0:
                sender = change["contacts"][0].get("profile", {}).get("name")
        except Exception:
            message_text = ""
    else:
        # Direct JSON format {"from_number": "...", "message": "..."}
        message_text = json_data.get("message", "")
        from_num = json_data.get("from_number", from_num)
        sender = json_data.get("sender_name")

    result = WhatsAppService.process_message(
        message=message_text,
        from_number=from_num,
        sender_name=sender
    )
    return result


@router.post(
    "/simulate",
    response_model=WhatsAppReplyResponse,
    status_code=status.HTTP_200_OK,
    summary="Simulate WhatsApp Message",
    description="Test the WhatsApp bot with custom Gujarati, Hindi, or English farmer queries without requiring Twilio or Meta."
)
def simulate_whatsapp_message(payload: WhatsAppIncomingMessage):
    result = WhatsAppService.process_message(
        message=payload.message,
        from_number=payload.from_number,
        sender_name=payload.sender_name
    )
    return WhatsAppReplyResponse(
        to_number=result.get("to_number", payload.from_number),
        reply_text=result.get("reply_text", ""),
        detected_intent=result.get("detected_intent", "rag_query"),
        language=result.get("language", "English")
    )


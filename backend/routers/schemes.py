"""
backend/routers/schemes.py - Endpoints for exploring agricultural schemes from PostgreSQL,
tracking portal deadlines, and subscribing to SMS window alerts.
"""

from typing import Optional, Dict, Any, List
from datetime import datetime
import secrets
import json
import logging
from fastapi import APIRouter, Depends, HTTPException, Query, Path, Response, status
from sqlalchemy.orm import Session
from backend.config import settings
from backend.database import get_db
from backend.auth import get_current_user
from backend.models.db_models import SchemeApplication, User
from backend.services.scheme_service import SchemeService
from backend.services.scheme_ingestion_service import SchemeIngestionService
from backend.services.notification_service import NotificationService
from backend.models.schemas import (
    SchemeListResponse,
    SchemeDetailOut,
    AlertSubscribeRequest,
    AlertSubscribeResponse,
    SchemeApplicationRequest,
    SchemeApplicationResponse
)

router = APIRouter(prefix="/schemes", tags=["Schemes"])
logger = logging.getLogger("setu_ai.schemes")


SCHEME_DEADLINE_DATA: Dict[str, Dict[str, Any]] = {
    "tractor": {
        "scheme_name": "i-Khedut Tractor Sahay Scheme",
        "badge_text_en": "⏰ Window: 14 Days Left",
        "badge_text_gu": "⏰ અરજી વિન્ડો: ૧૪ દિવસ બાકી",
        "badge_text_hi": "⏰ आवेदन खिड़की: 14 दिन शेष",
        "status": "closing_soon",
        "days_left": 14,
        "portal_name": "i-Khedut Portal Gujarat",
        "closing_date": "15th November",
        "is_active": True
    },
    "kusum": {
        "scheme_name": "PM-KUSUM Solar Pump Scheme",
        "badge_text_en": "⏰ Window: 22 Days Left",
        "badge_text_gu": "⏰ અરજી વિન્ડો: ૨૨ દિવસ બાકી",
        "badge_text_hi": "⏰ आवेदन खिड़की: 22 दिन शेष",
        "status": "active",
        "days_left": 22,
        "portal_name": "MNRE / GUVNL Surya Portal",
        "closing_date": "25th November",
        "is_active": True
    },
    "bima": {
        "scheme_name": "PMFBY Pradhan Mantri Fasal Bima Yojana",
        "badge_text_en": "⚡ Window: 18 Days Left",
        "badge_text_gu": "⚡ વીમા વિન્ડો: ૧૮ દિવસ બાકી",
        "badge_text_hi": "⚡ बीमा खिड़की: 18 दिन शेष",
        "status": "closing_soon",
        "days_left": 18,
        "portal_name": "PMFBY National Portal",
        "closing_date": "20th November",
        "is_active": True
    },
    "kisan": {
        "scheme_name": "PM-KISAN Samman Nidhi",
        "badge_text_en": "🟢 Year-Round Active",
        "badge_text_gu": "🟢 આખું વર્ષ સક્રિય",
        "badge_text_hi": "🟢 पूरे वर्ष सक्रिय",
        "status": "year_round",
        "days_left": None,
        "portal_name": "pmkisan.gov.in",
        "closing_date": "Open Year-Round",
        "is_active": True
    },
    "credit": {
        "scheme_name": "Kisan Credit Card (KCC) Scheme",
        "badge_text_en": "🟢 Year-Round Active",
        "badge_text_gu": "🟢 આખું વર્ષ સક્રિય",
        "badge_text_hi": "🟢 पूरे वर्ष सक्रिय",
        "status": "year_round",
        "days_left": None,
        "portal_name": "Lead District Bank / Jan Samarth",
        "closing_date": "Open Year-Round",
        "is_active": True
    },
    "mechanization": {
        "scheme_name": "Sub-Mission on Agricultural Mechanization (SMAM)",
        "badge_text_en": "⏳ Closes in 9 Days",
        "badge_text_gu": "⏳ ૯ દિવસમાં બંધ થશે",
        "badge_text_hi": "⏳ 9 दिनों में बंद",
        "status": "closing_soon",
        "days_left": 9,
        "portal_name": "agrimachinery.nic.in",
        "closing_date": "10th November",
        "is_active": True
    },
    "drip": {
        "scheme_name": "GGRC Micro Irrigation (Drip Sahay)",
        "badge_text_en": "🟢 Year-Round Active",
        "badge_text_gu": "🟢 આખું વર્ષ સક્રિય",
        "badge_text_hi": "🟢 पूरे वर्ष सक्रिय",
        "status": "year_round",
        "days_left": None,
        "portal_name": "ggrc.co.in",
        "closing_date": "Open Year-Round",
        "is_active": True
    }
}


def get_scheme_deadline_info(scheme_name: str) -> Dict[str, Any]:
    """
    Returns application portal window, days remaining, and badge metadata.
    """
    name_lower = (scheme_name or "").lower()
    for key, data in SCHEME_DEADLINE_DATA.items():
        if key in name_lower:
            return data
    return {
        "scheme_name": scheme_name,
        "badge_text_en": "🟢 Application Active",
        "badge_text_gu": "🟢 અરજી સક્રિય",
        "badge_text_hi": "🟢 आवेदन सक्रिय",
        "status": "active",
        "days_left": None,
        "portal_name": "Official Agriculture Portal",
        "closing_date": "Check official portal",
        "is_active": True
    }


@router.get(
    "",
    response_model=SchemeListResponse,
    include_in_schema=False
)
@router.get(
    "/list",
    response_model=SchemeListResponse,
    summary="List all government schemes",
    description="Returns all agricultural schemes stored in PostgreSQL with optional state, department, and text filters."
)
def list_schemes(
    response: Response,
    state: Optional[str] = Query(None, description="Filter schemes by state (e.g. 'Gujarat', 'All India')"),
    department: Optional[str] = Query(None, description="Filter schemes by department name"),
    search: Optional[str] = Query(None, description="Text search across scheme name, description, and benefit"),
    skip: int = Query(0, ge=0, description="Offset for pagination"),
    limit: int = Query(100, ge=1, le=1000, description="Max schemes to return"),
    db: Session = Depends(get_db)
):
    total, schemes = SchemeService.get_schemes(
        db=db,
        state=state,
        department=department,
        search=search,
        skip=skip,
        limit=limit
    )
    response.headers["Cache-Control"] = "public, max-age=300, stale-while-revalidate=3600"
    return SchemeListResponse(total=total, items=schemes)


@router.get(
    "/deadlines",
    summary="Get all scheme application deadlines and portal windows",
    description="Returns current opening and closing window status for key agricultural schemes."
)
def get_all_deadlines(response: Response):
    response.headers["Cache-Control"] = "public, max-age=300, stale-while-revalidate=3600"
    return list(SCHEME_DEADLINE_DATA.values())


@router.post(
    "/alerts/subscribe",
    response_model=AlertSubscribeResponse,
    summary="Subscribe to WhatsApp & SMS portal deadline alert",
    description="Registers farmer's mobile/WhatsApp number for notifications and sends an instant WhatsApp welcome greeting."
)
def subscribe_alert(request: AlertSubscribeRequest):
    whatsapp_target = request.whatsapp_number or request.phone_number
    res = NotificationService.send_whatsapp_alert(
        phone_number=whatsapp_target,
        scheme_name=request.scheme_name
    )
    return AlertSubscribeResponse(
        success=res.get("success", True),
        phone_number=res.get("phone_number", request.phone_number),
        scheme_name=request.scheme_name,
        message=res.get("message", f"WhatsApp alert active for {request.phone_number}"),
        whatsapp_sent=bool(res.get("whatsapp_sent", False)),
        direct_whatsapp_url=res.get("direct_whatsapp_url"),
        greeting_preview=res.get("greeting_preview")
    )


def _mask_sensitive_tail(value: Optional[str]) -> Optional[str]:
    if not value:
        return None
    cleaned = "".join(ch for ch in value if ch.isalnum())
    if len(cleaned) <= 4:
        return "XXXX"
    return f"XXXX-XXXX-{cleaned[-4:]}"


@router.post(
    "/apply",
    response_model=SchemeApplicationResponse,
    summary="Submit direct scheme application form",
    description="Submits the simplified online scheme application form, records reference ID, and sends WhatsApp confirmation."
)
def apply_scheme(
    request: SchemeApplicationRequest,
    db: Session = Depends(get_db)
):
    app_id = f"SETU-2026-APP-{secrets.token_hex(3).upper()}"
    now_str = datetime.now().strftime("%d %b %Y, %I:%M %p")

    # Store in database via SQLAlchemy (supports PostgreSQL & SQLite) with masked PII
    try:
        app_record = SchemeApplication(
            application_id=app_id,
            scheme_id=request.scheme_id,
            scheme_name=request.scheme_name,
            farmer_name=request.farmer_name,
            phone_number=request.phone_number,
            aadhaar_number=_mask_sensitive_tail(request.aadhaar_number),
            state=request.state,
            district=request.district,
            taluka=request.taluka,
            village=request.village,
            land_size=request.land_size,
            survey_number=request.survey_number,
            bank_account=_mask_sensitive_tail(request.bank_account),
            ifsc_code=request.ifsc_code,
            documents_json=json.dumps(request.documents_submitted or []),
            status="Submitted"
        )
        db.add(app_record)
        db.commit()
    except Exception as e:
        logger.warning(f"Failed to insert application into database: {e}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to submit application right now. Please try again later.",
        )

    # Dispatch WhatsApp confirmation
    wa_res = NotificationService.send_application_receipt_whatsapp(
        phone_number=request.phone_number,
        farmer_name=request.farmer_name,
        scheme_name=request.scheme_name,
        application_id=app_id,
        district=request.district
    )

    return SchemeApplicationResponse(
        success=True,
        application_id=app_id,
        scheme_name=request.scheme_name,
        farmer_name=request.farmer_name,
        submission_date=now_str,
        status="Submitted",
        message=f"Application {app_id} submitted successfully! WhatsApp receipt sent to {request.phone_number}.",
        direct_whatsapp_url=wa_res.get("direct_whatsapp_url")
    )



@router.get(
    "/{scheme_id}",
    response_model=SchemeDetailOut,
    summary="Get scheme details by ID",
    description="Retrieves a single scheme with full description, benefit, and structured eligibility rules."
)
def get_scheme(
    scheme_id: int = Path(..., ge=1, description="Primary key ID of the scheme"),
    db: Session = Depends(get_db)
):
    return SchemeService.get_scheme_by_id(db=db, scheme_id=scheme_id)


@router.post(
    "/sync",
    summary="Scan government portals and auto-sync new agricultural schemes",
    description="Monitors PIB, MyScheme, and State Agriculture portals for new farmer welfare schemes and ingests them into the database, catalogs, and FAISS vector index."
)
def sync_government_schemes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Automated scan and ingestion of newly introduced schemes from monitored government portals.
    Requires authenticated admin/staff privileges.
    """
    if (current_user.role or "farmer").lower() not in ("admin", "staff"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin or staff authorization required to sync schemes.",
        )
    return SchemeIngestionService.sync_new_government_schemes(db=db)


@router.get(
    "/sync/status",
    summary="Get scheme auto-sync and ingestion engine status",
    description="Returns current status of the automated government scheme watcher and recent ingestion logs."
)
def get_sync_status(db: Session = Depends(get_db)):
    """
    Retrieves the status of the automated government scheme watcher.
    """
    return SchemeIngestionService.get_sync_status(db=db)


@router.post(
    "/ingest",
    summary="Ingest a new government scheme directly",
    description="Allows administrators or extension officers to ingest a newly announced agricultural scheme into Setu AI."
)
def ingest_new_scheme(
    scheme_data: Dict[str, Any],
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Directly ingests a new scheme into PostgreSQL, SQLite, structured files, and FAISS vector store.
    Requires authenticated admin/staff privileges.
    """
    if (current_user.role or "farmer").lower() not in ("admin", "staff"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin or staff authorization required to ingest schemes.",
        )
    return SchemeIngestionService.ingest_scheme(scheme_data=scheme_data, db=db, source_name="Direct Ingestion API")


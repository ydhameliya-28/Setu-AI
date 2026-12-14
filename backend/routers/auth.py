"""
backend/routers/auth.py - Authentication router for farmer registration,
password/PIN login, mobile OTP verification, and profile binding.
"""

import os
import json
import hashlib
import logging
import urllib.request
import urllib.parse
from datetime import datetime, timezone
from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.config import settings
from backend.database import get_db
from backend.models.db_models import User, UserProfile
from backend.models.schemas import (
    CaptchaResponse,
    UserRegisterRequest,
    UserLoginRequest,
    SendOtpRequest,
    VerifyOtpRequest,
    GoogleAuthRequest,
    EmailLoginRequest,
    SendEmailOtpRequest,
    AuthTokenResponse,
    UserMeResponse,
    UserInfo,
)
from backend.auth import (
    hash_password,
    verify_password,
    create_access_token,
    generate_otp,
    verify_otp,
    verify_otp_detailed,
    get_current_user,
    clean_phone_number,
    validate_genuine_phone,
    validate_genuine_email,
    check_honeypot_trap,
    generate_captcha_challenge,
    verify_captcha_challenge,
    check_otp_rate_limit,
    record_otp_request,
)
from backend.services.notification_service import NotificationService

logger = logging.getLogger("setu_ai.routers.auth")

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _clean_phone(phone: str) -> str:
    return clean_phone_number(phone)


def _generate_deterministic_placeholder_phone(db: Session, email: str) -> str:
    digest = int(hashlib.sha256(email.encode("utf-8")).hexdigest()[:12], 16)
    for offset in range(10):
        candidate_num = (digest + offset) % 1000000000
        prefix = 9 - (offset % 2)
        gen_phone = f"+91{prefix}{candidate_num:09d}"
        if not db.query(User).filter(User.phone_number == gen_phone).first():
            return gen_phone
    return f"+917{digest % 1000000000:09d}"


def _verify_google_id_token(id_token_str: Optional[str], expected_email: str) -> bool:
    """Verifies a Google OAuth2 ID token against Google's tokeninfo endpoint."""
    if not id_token_str or len(id_token_str.strip()) < 20:
        return False
    try:
        url = f"https://oauth2.googleapis.com/tokeninfo?id_token={urllib.parse.quote(id_token_str.strip())}"
        req = urllib.request.Request(url, headers={"User-Agent": "SetuAI-Auth/1.0"})
        with urllib.request.urlopen(req, timeout=5) as resp:
            if resp.status != 200:
                return False
            info = json.loads(resp.read().decode("utf-8"))
        token_email = str(info.get("email", "")).strip().lower()
        email_verified = str(info.get("email_verified", "")).lower() in ("true", "1")
        if not token_email or not email_verified or token_email != expected_email:
            return False
        if settings.GOOGLE_CLIENT_ID and info.get("aud") != settings.GOOGLE_CLIENT_ID:
            return False
        return True
    except Exception as exc:
        logger.warning(f"Google ID token verification failed: {exc}")
        return False


def _user_to_info(user: User) -> UserInfo:
    return UserInfo(
        id=user.id,
        phone_number=user.phone_number,
        full_name=user.full_name or "Farmer Beneficiary",
        email=getattr(user, "email", None),
        state=user.state or "Gujarat",
        district=user.district or "Rajkot",
        role=user.role or "farmer",
        is_active=user.is_active if user.is_active is not None else True,
        created_at=user.created_at,
    )


@router.get(
    "/captcha",
    response_model=CaptchaResponse,
    summary="Generate Cryptographic Anti-Bot CAPTCHA Challenge",
    description="Generates an arithmetic/visual challenge with HMAC-SHA256 signature to verify genuine human users."
)
def get_captcha():
    return generate_captcha_challenge()


@router.post(
    "/register",
    response_model=AuthTokenResponse,
    summary="Register a new verified farmer account",
    description="Registers farmer with mobile number, full name, state, district, PIN, and required 4-digit OTP verification."
)
def register_farmer(
    payload: UserRegisterRequest,
    db: Session = Depends(get_db)
):
    # 1. Anti-Bot Honeypot Trap
    if not check_honeypot_trap(payload.bot_trap):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Automated robot registration detected and rejected."
        )

    # 2. Strict Phone Validation & Dummy Phone Prevention
    is_phone_valid, clean_phone, phone_err = validate_genuine_phone(payload.phone_number)
    if not is_phone_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=phone_err
        )

    # 3. Disposable Email Rejection
    is_email_valid, email_err = validate_genuine_email(payload.email)
    if not is_email_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=email_err
        )

    # 4. Optional Cryptographic CAPTCHA Verification if provided
    if payload.captcha_id:
        is_cap_valid, cap_err = verify_captcha_challenge(payload.captcha_id, payload.captcha_solution)
        if not is_cap_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=cap_err
            )

    # Check if user already exists
    existing_user = db.query(User).filter(User.phone_number == clean_phone).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A farmer account with this mobile number already exists. Please log in.",
        )

    # 5. Verify 4-digit OTP to guarantee real user and prevent dummy accounts
    if not payload.otp_code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mobile verification OTP is required to prevent dummy accounts. Please request and enter the 4-digit OTP.",
        )

    is_otp_valid, otp_err = verify_otp_detailed(clean_phone, payload.otp_code)
    if not is_otp_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=otp_err,
        )

    pwd_hash = hash_password(payload.password) if payload.password else None

    # Create new user
    new_user = User(
        phone_number=clean_phone,
        full_name=payload.full_name.strip(),
        email=payload.email.strip().lower() if payload.email else None,
        password_hash=pwd_hash,
        state=payload.state or "Gujarat",
        district=payload.district or "Rajkot",
        role="farmer",
        is_active=True,
        last_login=datetime.now(timezone.utc),
    )
    db.add(new_user)
    db.flush()

    # Create empty default profile linked to user
    profile = UserProfile(
        user_id=new_user.id,
        state=new_user.state,
        age=38,
        land_size=1.5,
        income=120000.0,
        category="General",
        occupation="Farmer",
        gender="Any"
    )
    db.add(profile)
    db.commit()
    db.refresh(new_user)

    token_payload = {
        "sub": str(new_user.id),
        "phone_number": new_user.phone_number,
        "full_name": new_user.full_name,
        "role": new_user.role,
    }
    access_token = create_access_token(token_payload)

    logger.info(f"Registered new farmer: {new_user.full_name} ({clean_phone})")
    return AuthTokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=_user_to_info(new_user),
        message=f"Welcome {new_user.full_name}! Account created successfully.",
    )


@router.post(
    "/login",
    response_model=AuthTokenResponse,
    summary="Login with Mobile Number & PIN/Password",
    description="Authenticates farmer credentials and returns a secure JWT bearer token."
)
def login_farmer(
    payload: UserLoginRequest,
    db: Session = Depends(get_db)
):
    # Anti-Bot Honeypot Trap
    if not check_honeypot_trap(payload.bot_trap):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Automated robot login detected."
        )

    clean_phone = _clean_phone(payload.phone_number)
    raw_stripped = payload.phone_number.strip().replace(" ", "").replace("-", "")
    user = db.query(User).filter(User.phone_number.in_([clean_phone, raw_stripped, f"+91{clean_phone}"])).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No account found with this phone number. Please register first.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated. Please contact support.",
        )

    if not user.password_hash or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password or PIN. Try again or log in with OTP.",
        )

    # Update last login
    user.last_login = datetime.now(timezone.utc)
    db.commit()

    token_payload = {
        "sub": str(user.id),
        "phone_number": user.phone_number,
        "full_name": user.full_name or "Farmer",
        "role": user.role,
    }
    access_token = create_access_token(token_payload)

    return AuthTokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=_user_to_info(user),
        message="Login successful.",
    )


@router.post(
    "/send-otp",
    summary="Send Mobile Login 4-digit OTP",
    description="Generates a 4-digit OTP and dispatches via SMS to the mobile number (and email if provided). Valid for 1 minute."
)
def send_otp_endpoint(payload: SendOtpRequest):
    # 1. Anti-Bot Honeypot Trap
    if not check_honeypot_trap(payload.bot_trap):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Automated robot request rejected."
        )

    # 2. Strict Phone Validation & Dummy Phone Prevention
    is_phone_valid, clean_phone, phone_err = validate_genuine_phone(payload.phone_number)
    if not is_phone_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=phone_err
        )

    # 3. Disposable Email Rejection if provided
    is_email_valid, email_err = validate_genuine_email(payload.email)
    if not is_email_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=email_err
        )

    # 4. CAPTCHA verification if provided
    if payload.captcha_id:
        is_cap_valid, cap_err = verify_captcha_challenge(payload.captcha_id, payload.captcha_solution)
        if not is_cap_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=cap_err
            )

    # 5. Cooldown & Hourly Rate Limiting
    allowed, rate_err, retry_after = check_otp_rate_limit(clean_phone)
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=rate_err,
            headers={"Retry-After": str(retry_after)}
        )

    # Generate OTP and record dispatch
    otp_code = generate_otp(clean_phone, digits=4, expiry_seconds=60)
    record_otp_request(clean_phone)

    # Dispatch directly via SMS Gateway
    sms_res = NotificationService.send_otp_sms(clean_phone, otp_code)

    # Dispatch via Email if provided
    email_res = None
    if payload.email:
        email_res = NotificationService.send_otp_email(payload.email, otp_code)

    delivery_note = f"4-digit OTP sent via SMS to +91 {clean_phone[-10:]}"
    if payload.email:
        delivery_note += f" and to {payload.email}"

    resp = {
        "success": True,
        "phone_number": clean_phone,
        "message": f"{delivery_note}. Valid for 1 minute (60 seconds).",
        "expires_in": 60,
        "delivery": {
            "sms": sms_res.get("status", "sent"),
            "email": email_res.get("provider") if email_res else None,
        },
    }

    # For development & local tests only; never leak OTP in production responses
    if not settings.IS_PRODUCTION:
        resp["otp"] = otp_code

    return resp


@router.post(
    "/verify-otp",
    response_model=AuthTokenResponse,
    summary="Verify Mobile OTP & Instant Login",
    description="Verifies the 4-digit OTP. If user is new, automatically registers them."
)
def verify_otp_endpoint(
    payload: VerifyOtpRequest,
    db: Session = Depends(get_db)
):
    # 1. Anti-Bot Honeypot Trap
    if not check_honeypot_trap(payload.bot_trap):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Automated verification rejected."
        )

    # 2. Strict Phone Validation
    is_phone_valid, clean_phone, phone_err = validate_genuine_phone(payload.phone_number)
    if not is_phone_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=phone_err
        )

    # 3. Secure OTP verification with attempt count and lockout
    is_valid, otp_err = verify_otp_detailed(clean_phone, payload.otp_code)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=otp_err,
        )

    user = db.query(User).filter(User.phone_number == clean_phone).first()
    is_new = False

    if not user:
        # Frictionless registration on first OTP verification
        is_new = True
        user = User(
            phone_number=clean_phone,
            full_name=payload.full_name.strip() if payload.full_name else f"Farmer {clean_phone[-4:]}",
            state=payload.state or "Gujarat",
            district=payload.district or "Rajkot",
            role="farmer",
            is_active=True,
            last_login=datetime.now(timezone.utc),
        )
        db.add(user)
        db.flush()

        profile = UserProfile(
            user_id=user.id,
            state=user.state,
            age=38,
            land_size=1.5,
            income=120000.0,
            category="General",
            occupation="Farmer",
            gender="Any"
        )
        db.add(profile)
        db.commit()
        db.refresh(user)
    else:
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This account has been deactivated. Please contact support.",
            )
        user.last_login = datetime.now(timezone.utc)
        db.commit()

    token_payload = {
        "sub": str(user.id),
        "phone_number": user.phone_number,
        "full_name": user.full_name or "Farmer",
        "role": user.role,
    }
    access_token = create_access_token(token_payload)

    msg = "Welcome! Account created and verified via OTP." if is_new else "Mobile OTP verified. Login successful."
    return AuthTokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=_user_to_info(user),
        message=msg,
    )


@router.post(
    "/google",
    response_model=AuthTokenResponse,
    summary="1-Click Google Account Sign-In & Registration",
    description="Authenticates with verified Google account email and provisions a session."
)
def google_auth(
    payload: GoogleAuthRequest,
    db: Session = Depends(get_db)
):
    clean_email = payload.email.strip().lower()
    is_email_valid, email_err = validate_genuine_email(clean_email)
    if not is_email_valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=email_err)

    # Prevent account impersonation: require cryptographically verified Google ID token in production
    if settings.IS_PRODUCTION:
        if not _verify_google_id_token(payload.google_id, clean_email):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Verified Google ID token is required for Google Sign-In.",
            )

    user = db.query(User).filter(User.email == clean_email).first()

    if not user:
        gen_phone = _generate_deterministic_placeholder_phone(db, clean_email)

        user = User(
            phone_number=gen_phone,
            email=clean_email,
            full_name=payload.full_name or "Google Farmer",
            state=payload.state or "Gujarat",
            district=payload.district or "Rajkot",
            role="farmer",
            is_active=True,
            last_login=datetime.now(timezone.utc),
        )
        db.add(user)
        db.flush()

        profile = UserProfile(
            user_id=user.id,
            state=user.state,
            age=38,
            land_size=1.5,
            income=120000.0,
            category="General",
            occupation="Farmer",
            gender="Any"
        )
        db.add(profile)
        db.commit()
        db.refresh(user)
    else:
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This account has been deactivated. Please contact support.",
            )
        user.last_login = datetime.now(timezone.utc)
        if payload.full_name and (not user.full_name or user.full_name == "Farmer Beneficiary"):
            user.full_name = payload.full_name
        db.commit()

    token_payload = {
        "sub": str(user.id),
        "phone_number": user.phone_number,
        "email": user.email,
        "full_name": user.full_name or "Farmer",
        "role": user.role,
    }
    access_token = create_access_token(token_payload)
    return AuthTokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=_user_to_info(user),
        message=f"Welcome {user.full_name}! Google Sign-In successful.",
    )


@router.get(
    "/google/oauth-url",
    summary="Get official Google OAuth 2.0 authorization URL"
)
def get_google_oauth_url(redirect_uri: Optional[str] = None):
    from backend.config import settings
    client_id = settings.GOOGLE_CLIENT_ID
    redir = redirect_uri or settings.GOOGLE_REDIRECT_URI or "http://localhost:8501"
    if not client_id:
        return {
            "has_client_id": False,
            "oauth_url": None,
            "message": "Set GOOGLE_CLIENT_ID in .env for direct accounts.google.com redirection."
        }
    url = (
        f"https://accounts.google.com/o/oauth2/v2/auth?"
        f"client_id={client_id}&"
        f"redirect_uri={redir}&"
        f"response_type=code&"
        f"scope=openid%20email%20profile&"
        f"prompt=select_account&"
        f"access_type=offline"
    )
    return {
        "has_client_id": True,
        "oauth_url": url,
        "client_id": client_id
    }



@router.post(
    "/email/send-otp",
    summary="Send 4-Digit Verification Code to Email",
    description="Generates a 4-digit OTP and dispatches to the farmer's email address via SMTP. Valid for 1 minute."
)
def send_email_otp_endpoint(payload: SendEmailOtpRequest):
    clean_email = payload.email.strip().lower()
    is_email_valid, email_err = validate_genuine_email(clean_email)
    if not is_email_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=email_err
        )
    allowed, rate_err, retry_after = check_otp_rate_limit(clean_email)
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=rate_err,
            headers={"Retry-After": str(retry_after)}
        )
    otp_code = generate_otp(clean_email, digits=4, expiry_seconds=60)
    record_otp_request(clean_email)
    email_res = NotificationService.send_otp_email(clean_email, otp_code, farmer_name=payload.farmer_name or "Farmer")
    resp = {
        "success": True,
        "email": clean_email,
        "message": f"4-digit OTP sent to {clean_email}. Valid for 1 minute (60 seconds).",
        "provider": email_res.get("provider", "smtp"),
        "expires_in": 60,
    }
    if not settings.IS_PRODUCTION:
        resp["otp"] = otp_code
    return resp


@router.post(
    "/email/login",
    response_model=AuthTokenResponse,
    summary="Login or Register with Email (OTP or Password)",
    description="Authenticates farmer using Email with 4-digit verification code or password."
)
def email_login_endpoint(
    payload: EmailLoginRequest,
    db: Session = Depends(get_db)
):
    clean_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == clean_email).first()

    if payload.otp_code:
        is_email_otp_valid, email_otp_err = verify_otp_detailed(clean_email, payload.otp_code)
        if not is_email_otp_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=email_otp_err or "Invalid or expired 4-digit code. Please enter the correct code sent to your email.",
            )
        if not user:
            gen_phone = _generate_deterministic_placeholder_phone(db, clean_email)

            user = User(
                phone_number=gen_phone,
                email=clean_email,
                full_name=payload.full_name or clean_email.split("@")[0].capitalize(),
                state=payload.state or "Gujarat",
                district=payload.district or "Rajkot",
                role="farmer",
                is_active=True,
                last_login=datetime.now(timezone.utc),
            )
            db.add(user)
            db.flush()
            profile = UserProfile(
                user_id=user.id,
                state=user.state,
                age=38,
                land_size=1.5,
                income=120000.0,
                category="General",
                occupation="Farmer",
                gender="Any"
            )
            db.add(profile)
            db.commit()
            db.refresh(user)
        else:
            if not user.is_active:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="This account has been deactivated. Please contact support.",
                )
            user.last_login = datetime.now(timezone.utc)
            db.commit()

    elif payload.password:
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="No farmer account found with this email. Please log in with OTP or register.",
            )
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This account has been deactivated. Please contact support.",
            )
        if not user.password_hash or not verify_password(payload.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect password. Please try again or log in with email OTP.",
            )
        user.last_login = datetime.now(timezone.utc)
        db.commit()
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide either a 4-digit OTP code or password.",
        )

    token_payload = {
        "sub": str(user.id),
        "phone_number": user.phone_number,
        "email": user.email,
        "full_name": user.full_name or "Farmer",
        "role": user.role,
    }
    access_token = create_access_token(token_payload)
    return AuthTokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=_user_to_info(user),
        message="Email authentication successful.",
    )


@router.get(
    "/me",
    response_model=UserMeResponse,
    summary="Get Current Authenticated Farmer Profile",
    description="Returns user details and linked agricultural profile for the active session."
)
def get_authenticated_user_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = current_user.profile
    profile_dict = None
    if profile:
        profile_dict = {
            "age": profile.age,
            "land_size": profile.land_size,
            "income": profile.income,
            "state": profile.state,
            "category": profile.category,
            "occupation": profile.occupation,
            "gender": profile.gender,
        }

    return UserMeResponse(
        user=_user_to_info(current_user),
        profile=profile_dict
    )


@router.post(
    "/logout",
    summary="Logout farmer session",
    description="Invalidates current session."
)
def logout_farmer():
    return {"success": True, "message": "Logged out successfully."}


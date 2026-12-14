"""
backend/auth.py - Robust authentication, password hashing, HS256 JWT tokens,
and mobile OTP verification for Setu AI.
"""

import os
import re
import json
import time
import hmac
import base64
import hashlib
import secrets
import logging
from typing import Optional, Dict, Any, Tuple, List
from collections import defaultdict
from datetime import datetime, timezone, timedelta
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from backend.config import settings
from backend.database import get_db
from backend.models.db_models import User, UserProfile

logger = logging.getLogger("setu_ai.auth")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)

# In-memory OTP storage: phone_number -> {"otp": str, "expires_at": float, "attempts": int}
_OTP_CACHE: Dict[str, Dict[str, Any]] = {}
OTP_EXPIRY_SECONDS = 60  # 1 minute (60 seconds) strictly enforced

# Anti-Bot & Velocity Tracking Stores
_OTP_REQUEST_HISTORY: Dict[str, List[float]] = defaultdict(list)
_OTP_LOCKOUTS: Dict[str, float] = {}  # phone -> unlock_timestamp
_USED_CAPTCHA_NONCES: Dict[str, float] = {}  # nonce -> expiry_time

# Common burner / throwaway email domains to reject fake registrations
DISPOSABLE_EMAIL_DOMAINS = {
    "tempmail.com", "guerrillamail.com", "10minutemail.com", "mailinator.com",
    "trashmail.com", "yopmail.com", "dispostable.com", "fakeinbox.com",
    "sharklasers.com", "getnada.com", "temp-mail.org", "throwawaymail.com",
    "crazymailing.com", "maildrop.cc", "nada.ltd", "mohmal.com", "burnermail.io",
    "inboxkitten.com", "tempail.com", "mytemp.email", "generator.email",
    "disposablemail.com", "moakt.com", "dropmail.me", "fakemailgenerator.com",
    "emailondeck.com", "guerrillamailblock.com", "guerrillamail.net", "guerrillamail.org"
}


# ==========================================
# 1. Cryptographic Password Hashing (PBKDF2-HMAC-SHA256)
# ==========================================

def hash_password(password: str) -> str:
    """
    Hashes a password using PBKDF2-HMAC-SHA256 with 100,000 iterations and a 16-byte random salt.
    Format: pbkdf2:sha256:100000$<salt_hex>$<hash_hex>
    """
    salt = secrets.token_hex(16)
    key = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        bytes.fromhex(salt),
        100_000
    )
    return f"pbkdf2:sha256:100000${salt}${key.hex()}"


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verifies a plain password against the stored PBKDF2 hash using constant-time comparison.
    """
    if not hashed_password or not plain_password:
        return False
    try:
        parts = hashed_password.split("$")
        if len(parts) != 3 or not parts[0].startswith("pbkdf2:sha256:"):
            return False
        iterations = int(parts[0].split(":")[2])
        salt = bytes.fromhex(parts[1])
        stored_key = parts[2]
        computed_key = hashlib.pbkdf2_hmac(
            "sha256",
            plain_password.encode("utf-8"),
            salt,
            iterations
        ).hex()
        return secrets.compare_digest(stored_key, computed_key)
    except Exception as e:
        logger.warning(f"Password verification error: {e}")
        return False


# ==========================================
# 2. HS256 JWT Token Signing & Decoding (RFC 7519)
# ==========================================

def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode("utf-8").rstrip("=")


def _b64url_decode(s: str) -> bytes:
    padding = "=" * ((4 - len(s) % 4) % 4)
    return base64.urlsafe_b64decode(s + padding)


def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """
    Creates a signed HS256 JWT access token.
    """
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(hours=settings.JWT_EXPIRATION_HOURS)

    to_encode["exp"] = int(expire.timestamp())
    to_encode["iat"] = int(datetime.now(timezone.utc).timestamp())

    header = {"alg": "HS256", "typ": "JWT"}
    header_b64 = _b64url_encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    payload_b64 = _b64url_encode(json.dumps(to_encode, separators=(",", ":")).encode("utf-8"))
    message = f"{header_b64}.{payload_b64}".encode("utf-8")

    secret_bytes = settings.JWT_SECRET_KEY.encode("utf-8")
    signature = hmac.new(secret_bytes, message, hashlib.sha256).digest()
    sig_b64 = _b64url_encode(signature)

    return f"{header_b64}.{payload_b64}.{sig_b64}"


def decode_access_token(token: str) -> Dict[str, Any]:
    """
    Decodes and cryptographically verifies an HS256 JWT token.
    Raises HTTPException(401) on expiration or signature tampering.
    """
    try:
        parts = token.split(".")
        if len(parts) != 3:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token structure",
                headers={"WWW-Authenticate": "Bearer"},
            )

        header_b64, payload_b64, sig_b64 = parts
        message = f"{header_b64}.{payload_b64}".encode("utf-8")

        secret_bytes = settings.JWT_SECRET_KEY.encode("utf-8")
        expected_sig = _b64url_encode(hmac.new(secret_bytes, message, hashlib.sha256).digest())

        if not secrets.compare_digest(sig_b64, expected_sig):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token signature",
                headers={"WWW-Authenticate": "Bearer"},
            )

        payload_bytes = _b64url_decode(payload_b64)
        payload = json.loads(payload_bytes.decode("utf-8"))

        # Verify expiration (reject tokens missing exp or exp <= 0)
        exp = payload.get("exp")
        if exp is None or not isinstance(exp, (int, float)) or exp <= 0 or exp < time.time():
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token has expired. Please log in again.",
                headers={"WWW-Authenticate": "Bearer"},
            )

        return payload
    except HTTPException:
        raise
    except Exception as e:
        logger.warning(f"Token decoding failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )


# ==========================================
# 3. Anti-Bot Verification, Honeypot & Genuine Identity Checks
# ==========================================

def clean_phone_number(raw_phone: str) -> str:
    """Strips country codes, dashes, plus signs, spaces, and leading zeros for standard 10-digit format."""
    digits = re.sub(r"\D", "", raw_phone)
    if digits.startswith("91") and len(digits) == 12:
        digits = digits[2:]
    elif digits.startswith("0") and len(digits) == 11:
        digits = digits[1:]
    return digits


def validate_genuine_phone(raw_phone: str) -> Tuple[bool, str, str]:
    """
    Validates that a mobile number is a genuine Indian mobile number and rejects dummy / repetitive numbers.
    Returns: (is_valid, clean_phone_number, error_message)
    """
    if not raw_phone:
        return False, "", "Mobile number is required."

    phone = clean_phone_number(raw_phone)

    if len(phone) != 10:
        return False, phone, "Mobile number must be exactly 10 digits."

    # Must start with 6, 7, 8, or 9 per Indian telecom standards
    if phone[0] not in {"6", "7", "8", "9"}:
        return False, phone, "Mobile number must start with 6, 7, 8, or 9 as per Indian telecom standards."

    # Check for all-identical digits (e.g., 0000000000, 1111111111, 9999999999)
    if len(set(phone)) <= 1:
        return False, phone, "Dummy mobile numbers with repetitive digits are not allowed."

    # Check for obvious sequential patterns
    dummy_sequences = {
        "1234567890", "0123456789", "9876543210", "0987654321",
        "9898989898", "9090909090", "9191919191", "9000000000"
    }
    if phone in dummy_sequences:
        return False, phone, "Invalid sequential or dummy mobile number."

    # Check if number has at least 3 unique digits
    if len(set(phone)) < 3:
        return False, phone, "Mobile number appears to be patterned or fake."

    return True, phone, ""


def validate_genuine_email(email: Optional[str]) -> Tuple[bool, str]:
    """
    Validates that an email is genuine and not from a disposable/burner domain.
    Returns: (is_valid, error_message)
    """
    if not email or not email.strip():
        return True, ""  # Email is optional

    clean_email = email.strip().lower()
    email_regex = r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"
    if not re.match(email_regex, clean_email):
        return False, "Please provide a valid email address format."

    domain = clean_email.split("@")[-1].strip()
    if domain in DISPOSABLE_EMAIL_DOMAINS or any(clean_email.endswith("." + d) for d in DISPOSABLE_EMAIL_DOMAINS):
        return False, "Temporary or disposable email services are not permitted. Please provide a genuine email."

    return True, ""


def check_honeypot_trap(bot_trap: Optional[str]) -> bool:
    """
    Honeypot detection: Bots automatically fill out all hidden fields.
    If bot_trap contains any character, it's an automated bot.
    Returns True if human (trap is empty), False if bot (trap filled).
    """
    if bot_trap and bot_trap.strip():
        logger.warning(f"Bot honeypot triggered with value: '{bot_trap}'")
        return False
    return True


# ==========================================
# 4. Cryptographic CAPTCHA System (HMAC-SHA256)
# ==========================================

def generate_captcha_challenge() -> Dict[str, Any]:
    """
    Generates a cryptographic anti-bot challenge with an SVG visual badge and signed token.
    Stateless and tamper-proof: payload is signed with HMAC-SHA256.
    """
    # Simple arithmetic challenge accessible for farmers
    num1 = secrets.randbelow(15) + 6   # 6 to 20
    num2 = secrets.randbelow(9) + 2    # 2 to 10
    op = secrets.choice(["+", "-"])

    if op == "-" and num1 < num2:
        num1, num2 = num2, num1

    solution = num1 + num2 if op == "+" else num1 - num2
    sol_str = str(solution)

    salt = secrets.token_hex(8)
    nonce = secrets.token_hex(8)
    now = int(time.time())
    expires_at = now + 180  # Valid for 3 minutes

    # Hash solution with salt and secret
    sol_hash = hashlib.sha256(f"{salt}:{sol_str}:{settings.JWT_SECRET_KEY}".encode("utf-8")).hexdigest()

    payload_data = {
        "sh": sol_hash,
        "salt": salt,
        "exp": expires_at,
        "nonce": nonce,
    }
    payload_b64 = _b64url_encode(json.dumps(payload_data, separators=(",", ":")).encode("utf-8"))
    secret_bytes = settings.JWT_SECRET_KEY.encode("utf-8")
    sig_b64 = _b64url_encode(hmac.new(secret_bytes, payload_b64.encode("utf-8"), hashlib.sha256).digest())
    captcha_id = f"{payload_b64}.{sig_b64}"

    question_text = f"{num1} {op} {num2} = ?"

    # SVG badge with subtle anti-bot noise lines and clear typography
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 54" width="220" height="54">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#064e3b"/>
      <stop offset="100%" stop-color="#047857"/>
    </linearGradient>
  </defs>
  <rect width="220" height="54" rx="12" fill="url(#g)"/>
  <path d="M10 12 Q50 35 110 18 T210 40" stroke="rgba(255,255,255,0.18)" stroke-width="2" fill="none"/>
  <path d="M15 42 Q80 10 140 38 T205 15" stroke="rgba(255,255,255,0.12)" stroke-width="2" fill="none"/>
  <text x="110" y="34" font-family="monospace, monospace" font-size="22" font-weight="bold" fill="#ecfdf5" text-anchor="middle" letter-spacing="3">{question_text}</text>
</svg>'''

    return {
        "captcha_id": captcha_id,
        "question": question_text,
        "image_svg": svg,
        "expires_in": 180,
        "message": "Please solve this arithmetic problem to verify you are a genuine human."
    }


def verify_captcha_challenge(captcha_id: Optional[str], solution: Optional[str]) -> Tuple[bool, str]:
    """
    Cryptographically verifies the CAPTCHA token and solution.
    Protects against replay attacks, tampering, and expiration.
    """
    if not captcha_id or not solution:
        return False, "Security verification challenge is required."

    clean_solution = str(solution).strip()
    if not clean_solution:
        return False, "Please enter the solution to the security challenge."

    try:
        parts = captcha_id.split(".")
        if len(parts) != 2:
            return False, "Invalid security challenge token format."

        payload_b64, sig_b64 = parts
        secret_bytes = settings.JWT_SECRET_KEY.encode("utf-8")
        expected_sig = _b64url_encode(hmac.new(secret_bytes, payload_b64.encode("utf-8"), hashlib.sha256).digest())

        if not secrets.compare_digest(sig_b64, expected_sig):
            return False, "Tampered security challenge token."

        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
        now = time.time()

        # Check expiration (3 mins)
        if now > payload.get("exp", 0):
            return False, "Security challenge has expired. Please refresh the question."

        nonce = payload.get("nonce", "")
        # Prevent replay attack
        if nonce in _USED_CAPTCHA_NONCES:
            return False, "This security challenge has already been used. Please refresh."

        # Verify solution
        salt = payload.get("salt", "")
        expected_hash = payload.get("sh", "")
        computed_hash = hashlib.sha256(f"{salt}:{clean_solution}:{settings.JWT_SECRET_KEY}".encode("utf-8")).hexdigest()

        if not secrets.compare_digest(expected_hash, computed_hash):
            return False, "Incorrect answer to security challenge. Please try again."

        # Mark nonce as used
        _USED_CAPTCHA_NONCES[nonce] = now + 300

        # Periodic cleanup of used nonces
        if len(_USED_CAPTCHA_NONCES) > 1000:
            for k in list(_USED_CAPTCHA_NONCES.keys()):
                if _USED_CAPTCHA_NONCES[k] < now:
                    del _USED_CAPTCHA_NONCES[k]

        return True, "Security verification passed."
    except Exception as e:
        logger.warning(f"CAPTCHA verification exception: {e}")
        return False, "Failed to verify security challenge."


# ==========================================
# 5. Mobile OTP Generation, Rate-Limiting & Verification
# ==========================================

def check_otp_rate_limit(phone_number: str) -> Tuple[bool, str, int]:
    """
    Enforces cooldown (45s) and hourly velocity limits (5/hr) on OTP requests.
    Returns: (allowed, reason, retry_after_seconds)
    """
    clean_phone = clean_phone_number(phone_number)
    now = time.time()

    # Check lockout
    unlock_time = _OTP_LOCKOUTS.get(clean_phone, 0)
    if now < unlock_time:
        wait_secs = int(unlock_time - now) + 1
        return False, f"Account verification temporarily locked due to repeated attempts. Try again in {wait_secs} seconds.", wait_secs

    timestamps = _OTP_REQUEST_HISTORY.get(clean_phone, [])
    # Filter for last 1 hour
    one_hour_ago = now - 3600
    timestamps = [ts for ts in timestamps if ts > one_hour_ago]
    _OTP_REQUEST_HISTORY[clean_phone] = timestamps

    # Cooldown check: at least 45 seconds between requests
    if timestamps and (now - timestamps[-1]) < 45:
        wait_secs = int(45 - (now - timestamps[-1])) + 1
        return False, f"Please wait {wait_secs} seconds before requesting a new OTP.", wait_secs

    # Max 5 OTPs per hour per phone
    if len(timestamps) >= 5:
        wait_secs = int(3600 - (now - timestamps[0])) + 1
        return False, "Maximum OTP request limit exceeded (5 per hour). Please wait before trying again.", wait_secs

    return True, "", 0


def record_otp_request(phone_number: str):
    """Records timestamp of an OTP dispatch for velocity tracking."""
    clean_phone = clean_phone_number(phone_number)
    _OTP_REQUEST_HISTORY[clean_phone].append(time.time())


def generate_otp(phone_number: str, digits: int = 4, expiry_seconds: int = 60) -> str:
    """
    Generates a secure 4-digit OTP for the farmer's mobile number or email.
    Valid strictly for 1 minute (60 seconds) with automated expiration.
    """
    clean_phone = clean_phone_number(phone_number)
    min_val = 10 ** (digits - 1)
    max_val = (10 ** digits) - 1
    otp_code = f"{secrets.randbelow(max_val - min_val + 1) + min_val}"
    _OTP_CACHE[clean_phone] = {
        "otp": otp_code,
        "expires_at": time.time() + expiry_seconds,
        "created_at": time.time(),
        "attempts": 0,
    }
    logger.info(f"Generated {digits}-digit OTP for {clean_phone}: {otp_code} (Valid for {expiry_seconds}s / 1 min)")
    return otp_code


def verify_otp_detailed(phone_number: str, otp_code: str) -> Tuple[bool, str]:
    """
    Verifies the submitted OTP against the mobile phone record with attempt tracking.
    Returns: (is_valid, error_message)
    """
    clean_phone = clean_phone_number(phone_number)
    now = time.time()

    # Check lockout
    unlock_time = _OTP_LOCKOUTS.get(clean_phone, 0)
    if now < unlock_time:
        wait_secs = int(unlock_time - now) + 1
        return False, f"Account verification temporarily locked. Try again in {wait_secs}s."

    record = _OTP_CACHE.get(clean_phone)
    if not record:
        return False, "Invalid or expired OTP. No active OTP found. Please request a new OTP."

    if now > record["expires_at"]:
        _OTP_CACHE.pop(clean_phone, None)
        return False, "Invalid or expired OTP. OTP has expired. Please request a new 4-digit OTP."

    if secrets.compare_digest(record["otp"], otp_code.strip()):
        _OTP_CACHE.pop(clean_phone, None)
        _OTP_LOCKOUTS.pop(clean_phone, None)
        return True, "Verification successful."

    record["attempts"] += 1
    if record["attempts"] >= 3:
        # Lockout for 10 minutes (600 seconds)
        _OTP_LOCKOUTS[clean_phone] = now + 600
        _OTP_CACHE.pop(clean_phone, None)
        logger.warning(f"Phone {clean_phone} locked out for 10 mins after 3 failed OTP attempts")
        return False, "Too many incorrect attempts. Verification locked for 10 minutes."

    remaining = 3 - record["attempts"]
    return False, f"Invalid or expired OTP. Incorrect OTP. {remaining} attempt(s) remaining."


def verify_otp(phone_number: str, otp_code: str) -> bool:
    """
    Verifies the submitted OTP against the mobile phone record.
    Returns: True if valid, False otherwise.
    """
    is_valid, _ = verify_otp_detailed(phone_number, otp_code)
    return is_valid


# ==========================================
# 4. FastAPI Authentication Dependencies
# ==========================================

def get_current_user_optional(
    token: Optional[str] = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> Optional[User]:
    """
    Optional user dependency: returns authenticated User object if valid token present, else None.
    """
    if not token:
        return None
    try:
        payload = decode_access_token(token)
        user_id = payload.get("sub")
        if not user_id:
            return None
        user = db.query(User).filter(User.id == int(user_id)).first()
        if user and not user.is_active:
            return None
        return user
    except Exception:
        return None


def get_current_user(
    token: Optional[str] = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    """
    Strict user dependency: raises HTTP 401 if token is missing, invalid, or expired.
    """
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please log in.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    payload = decode_access_token(token)
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token subject",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User associated with this token not found.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is deactivated.",
        )
    return user


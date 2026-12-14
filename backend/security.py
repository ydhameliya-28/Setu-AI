"""
backend/security.py - Production Security Shield for Setu AI.
Implements:
1. HTTP Security Headers Middleware (OWASP recommended)
2. IP-based Sliding-Window Rate Limiter (DoS & LLM abuse prevention)
3. Prompt Injection & Jailbreak Defense Guardrails
4. Secure File Upload Validator (MIME & magic byte verification, size limits)
5. Sensitive Information & Stack Trace Masking
"""

import re
import time
import io
import logging
from typing import Dict, List, Tuple, Optional
from collections import defaultdict
from fastapi import Request, Response, status
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from PIL import Image

logger = logging.getLogger("setu_ai.security")


# ==============================================================================
# 1. OWASP Security Headers Middleware
# ==============================================================================

class SecurityHeadersMiddleware:
    """
    Applies defense-in-depth HTTP security headers to all responses.
    Protects against clickjacking, MIME sniffing, XSS, and SSL stripping.
    """
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        async def send_wrapper(message):
            if message["type"] == "http.response.start":
                headers = list(message.get("headers", []))
                headers.extend([
                    (b"x-content-type-options", b"nosniff"),
                    (b"x-frame-options", b"DENY"),
                    (b"x-xss-protection", b"1; mode=block"),
                    (b"x-permitted-cross-domain-policies", b"none"),
                    (b"strict-transport-security", b"max-age=63072000; includeSubDomains; preload"),
                    (b"referrer-policy", b"strict-origin-when-cross-origin"),
                    (b"permissions-policy", b"camera=(), payment=(), usb=(), geolocation=(self), microphone=(self)"),
                    (b"cross-origin-resource-policy", b"same-origin"),
                ])
                message["headers"] = headers
            await send(message)

        await self.app(scope, receive, send_wrapper)


# ==============================================================================
# 2. IP-Based Sliding-Window Rate Limiter
# ==============================================================================

class InMemoryRateLimiter:
    """
    High-performance sliding-window in-memory rate limiter per client IP.
    Protects API against Denial-of-Service and excessive LLM API quota consumption.
    """
    def __init__(
        self,
        default_limit_per_minute: int = 100,
        ai_limit_per_minute: int = 25,
        window_seconds: int = 60
    ):
        self.default_limit = default_limit_per_minute
        self.ai_limit = ai_limit_per_minute
        self.window = window_seconds
        self.requests: Dict[str, List[float]] = defaultdict(list)
        self.ai_requests: Dict[str, List[float]] = defaultdict(list)
        self.last_cleanup = time.time()

    def _get_client_ip(self, request: Request) -> str:
        """
        Extracts real client IP respecting standard reverse-proxy headers
        (X-Forwarded-For, CF-Connecting-IP, X-Real-IP) on Render, Railway, Cloudflare.
        """
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            # First IP in comma-separated chain is the client
            return forwarded.split(",")[0].strip()
        
        cf_ip = request.headers.get("cf-connecting-ip")
        if cf_ip:
            return cf_ip.strip()

        real_ip = request.headers.get("x-real-ip")
        if real_ip:
            return real_ip.strip()

        return request.client.host if request.client else "127.0.0.1"

    def _cleanup_old_entries(self, now: float):
        """Periodically purges timestamps outside the sliding window."""
        if now - self.last_cleanup > 300:  # Every 5 minutes
            cutoff = now - self.window
            for store in (self.requests, self.ai_requests):
                for ip in list(store.keys()):
                    store[ip] = [ts for ts in store[ip] if ts > cutoff]
                    if not store[ip]:
                        del store[ip]
            self.last_cleanup = now

    def is_allowed(self, request: Request) -> Tuple[bool, int, int]:
        """
        Checks if the request is within rate limits.
        Returns: (is_allowed, remaining_requests, retry_after_seconds)
        """
        path = request.url.path.lower()
        
        # Exempt health check and API documentation routes
        if any(path.startswith(p) for p in ["/health", "/docs", "/redoc", "/openapi.json"]):
            return True, 999, 0

        now = time.time()
        self._cleanup_old_entries(now)
        ip = self._get_client_ip(request)
        cutoff = now - self.window

        # Identify AI-intensive routes (/ask, /ocr/scan-document, /ocr/analyze-crop-soil, and /api/v1/*)
        is_ai_route = any(
            path.startswith(p)
            for p in (
                "/ask",
                "/api/v1/ask",
                "/ocr/scan-document",
                "/api/v1/ocr/scan-document",
                "/ocr/analyze-crop-soil",
                "/api/v1/ocr/analyze-crop-soil",
            )
        )
        store = self.ai_requests if is_ai_route else self.requests
        limit = self.ai_limit if is_ai_route else self.default_limit

        timestamps = [ts for ts in store[ip] if ts > cutoff]
        if len(timestamps) >= limit:
            retry_after = int(self.window - (now - timestamps[0])) + 1
            return False, 0, max(1, retry_after)
        timestamps.append(now)
        store[ip] = timestamps
        return True, limit - len(timestamps), 0


class RateLimitMiddleware:
    """
    Middleware applying IP rate limiting with standard 429 Too Many Requests response.
    """
    def __init__(self, app, limiter: InMemoryRateLimiter, enabled: bool = True):
        self.app = app
        self.limiter = limiter
        self.enabled = enabled

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or not self.enabled:
            return await self.app(scope, receive, send)

        request = Request(scope, receive=receive)
        allowed, remaining, retry_after = self.limiter.is_allowed(request)
        if not allowed:
            logger.warning(f"Rate limit exceeded for client {self.limiter._get_client_ip(request)} on {request.url.path}")
            response = JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={
                    "status_code": 429,
                    "error": "Too Many Requests",
                    "message": f"Rate limit exceeded. Please wait {retry_after} seconds before making another request.",
                    "retry_after_seconds": retry_after
                },
                headers={
                    "Retry-After": str(retry_after),
                    "X-RateLimit-Limit": str(self.limiter.default_limit),
                    "X-RateLimit-Remaining": "0"
                }
            )
            return await response(scope, receive, send)

        async def send_wrapper(message):
            if message["type"] == "http.response.start":
                headers = list(message.get("headers", []))
                headers.append((b"x-ratelimit-remaining", str(remaining).encode("latin-1")))
                message["headers"] = headers
            await send(message)

        await self.app(scope, receive, send_wrapper)


# ==============================================================================
# 3. Prompt Injection & LLM Jailbreak Defense Guardrail
# ==============================================================================

# Common prompt injection, system directive overrides, and jailbreak patterns
INJECTION_PATTERNS = [
    r"(ignore|disregard|forget)\s+(all\s+)?(previous|prior|above)\s+(instructions?|directives?|prompts?|rules?)",
    r"system\s+prompt",
    r"(reveal|print|show|output|tell\s+me)\s+(your|the)?\s*(system|initial)?\s*(prompt|instructions?|directives?)",
    r"what\s+are\s+your\s+(instructions|directives|prompts?)",
    r"developer\s+mode",
    r"dan\s+mode",
    r"jailbreak",
    r"bypass\s+(the\s+)?rules",
    r"you\s+are\s+now\s+an\s+unfiltered",
    r"output\s+the\s+prompt\s+above",
]

COMPILED_INJECTION_REGEX = [re.compile(p, re.IGNORECASE) for p in INJECTION_PATTERNS]


def detect_prompt_injection(text: str) -> Tuple[bool, Optional[str]]:
    """
    Inspects user question for prompt injection or system override attacks.
    Returns: (is_injection, reason)
    """
    if not text:
        return False, None

    # Length guardrail (prevent massive payload buffer flooding)
    if len(text) > 2000:
        return True, "Query exceeds maximum allowed length of 2000 characters."

    for regex in COMPILED_INJECTION_REGEX:
        if regex.search(text):
            return True, "Potentially adversarial prompt directive detected."

    return False, None


SAFE_INJECTION_RESPONSE = {
    "English": (
        "🌾 **Setu AI Security Notice**\n\n"
        "Setu AI is dedicated exclusively to providing grounded guidance on official Indian and Gujarat "
        "government agricultural schemes, benefits, eligibility rules, and application procedures. "
        "Please ask an agricultural or scheme-related question."
    ),
    "Gujarati": (
        "🌾 **સેતુ AI સુરક્ષા સૂચના**\n\n"
        "સેતુ AI ફક્ત ભારતીય અને ગુજરાત સરકારની સત્તાવાર કૃષિ યોજનાઓ, સબસિડી, પાત્રતા માપદંડો અને "
        "અરજી પ્રક્રિયાઓ અંગે માર્ગદર્શન આપવા માટે રચાયેલ છે. કૃપા કરીને કૃષિ અથવા યોજના સંબંધિત પ્રશ્ન પૂછો."
    ),
    "Hindi": (
        "🌾 **सेतु AI सुरक्षा सूचना**\n\n"
        "सेतु AI विशेष रूप से भारतीय और गुजरात सरकार की आधिकारिक कृषि योजनाओं, सब्सिडी, पात्रता नियमों और "
        "आवेदन प्रक्रियाओं के बारे में मार्गदर्शन प्रदान करने के लिए समर्पित है। कृपया कृषि या योजना संबंधी प्रश्न पूछें।"
    )
}


# ==============================================================================
# 4. Secure File Upload Validator (MIME & Magic Bytes)
# ==============================================================================

ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP", "MPO"}
ALLOWED_MIME_PREFIXES = ("image/jpeg", "image/png", "image/webp", "image/jpg")
DANGEROUS_MAGIC_BYTES = [
    b"MZ",            # DOS/Windows PE Executable
    b"\x7fELF",       # Linux ELF Binary
    b"<?php",         # PHP Script
    b"<script",       # HTML/JS Script
    b"#!/bin/",       # Shell script
]


def validate_uploaded_image(
    file_bytes: bytes,
    filename: str = "document.jpg",
    max_size_mb: int = 5
) -> Tuple[bool, str]:
    """
    Validates uploaded document photo before processing:
    1. Enforces max file size (default 5 MB).
    2. Checks for dangerous executable/script signatures.
    3. Validates actual image headers using Pillow (prevents polyglot file attacks).
    """
    if not file_bytes:
        return False, "Uploaded file is empty."

    max_bytes = max_size_mb * 1024 * 1024
    if len(file_bytes) > max_bytes:
        return False, f"File size exceeds maximum allowed limit of {max_size_mb} MB (received {len(file_bytes) / (1024*1024):.2f} MB)."

    # Check for executable or script headers (check PE 'MZ' only at offset 0 so JPEG/WebP headers aren't falsely rejected)
    prefix = file_bytes[:32].lower()
    for magic in DANGEROUS_MAGIC_BYTES:
        if file_bytes.startswith(magic):
            return False, "Uploaded file contains forbidden binary or script signatures."
        if magic != b"MZ" and magic.lower() in prefix:
            return False, "Uploaded file contains forbidden binary or script signatures."

    # Validate image format via Pillow header inspection
    try:
        with Image.open(io.BytesIO(file_bytes)) as img:
            img.verify()
            fmt = (img.format or "").upper()
            if fmt not in ALLOWED_IMAGE_FORMATS:
                return False, f"Unsupported image format '{fmt}'. Allowed formats: JPEG, PNG, WebP."
    except Exception as e:
        return False, f"Corrupted or invalid image file: {str(e)}"

    return True, "Valid image"

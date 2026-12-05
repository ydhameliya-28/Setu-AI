import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Edge Security Middleware for Setu AI (Next.js / Vercel)
 * - Blocks common exploit/scanner probes (.env, .git, wp-admin, path traversal, null bytes)
 * - Enforces same-origin CSRF check on state-changing POST requests to /auth/* & /api/*
 * - Sliding-window rate limiting on /auth/* (20/min) and /api/* (60/min) per client IP
 * - Enforces JSON Content-Type and max payload size on POST requests
 * - Applies OWASP security headers on dynamic responses
 */

const RATE_WINDOW_MS = 60_000;
const AUTH_MAX_REQUESTS_PER_WINDOW = 20;
const API_MAX_REQUESTS_PER_WINDOW = 60;
const MAX_AUTH_CONTENT_LENGTH = 16_384; // 16 KB
const MAX_API_CONTENT_LENGTH = 8_192; // 8 KB

const ipRequestLog = new Map<string, number[]>();
let lastPrune = Date.now();

const BLOCKED_PROBE_PATTERNS = [
  '/.env',
  '/.git',
  '/.aws',
  '/.ds_store',
  '/.htaccess',
  '/.htpasswd',
  '/wp-admin',
  '/wp-login',
  '/wp-content',
  '/wp-includes',
  '/phpmyadmin',
  '/phpinfo',
  '/xmlrpc.php',
  '/cgi-bin',
  '/actuator',
  '/server-status',
  '/config.json',
  '/backup',
];

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }
  return request.ip || '127.0.0.1';
}

function checkEdgeRateLimit(
  bucketKey: string,
  maxRequests: number
): { allowed: boolean; remaining: number; retryAfter: number } {
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;

  if (now - lastPrune > 300_000) {
    ipRequestLog.forEach((timestamps, key) => {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) {
        ipRequestLog.delete(key);
      } else {
        ipRequestLog.set(key, fresh);
      }
    });
    lastPrune = now;
  }

  const timestamps = (ipRequestLog.get(bucketKey) || []).filter((t) => t > cutoff);
  if (timestamps.length >= maxRequests) {
    const retryAfter = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - timestamps[0])) / 1000));
    return { allowed: false, remaining: 0, retryAfter };
  }

  timestamps.push(now);
  ipRequestLog.set(bucketKey, timestamps);
  return { allowed: true, remaining: maxRequests - timestamps.length, retryAfter: 0 };
}

function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Permitted-Cross-Domain-Policies', 'none');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-DNS-Prefetch-Control', 'off');
  return response;
}

function isAllowedSameOriginPost(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // non-browser API / curl callers do not send Origin
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').toLowerCase();
  if (!host) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    return originHost === host;
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const lowerPath = pathname.toLowerCase();

  let decodedPath = lowerPath;
  try {
    decodedPath = decodeURIComponent(lowerPath);
  } catch {
    return applySecurityHeaders(
      NextResponse.json({ error: 'Malformed request path' }, { status: 400 })
    );
  }

  if (
    decodedPath.includes('..') ||
    decodedPath.includes('\0') ||
    search.includes('\0') ||
    BLOCKED_PROBE_PATTERNS.some((probe) => decodedPath.startsWith(probe) || decodedPath.includes(probe))
  ) {
    return applySecurityHeaders(
      NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    );
  }

  const isAuthRoute = lowerPath.startsWith('/auth/');
  const isApiRoute = lowerPath.startsWith('/api/');

  if (isAuthRoute || isApiRoute) {
    if (request.method === 'POST' && lowerPath !== '/auth/logout') {
      const isOcrUploadRoute = lowerPath.startsWith('/api/v1/ocr/');
      const isWebhookRoute = lowerPath.startsWith('/api/v1/whatsapp/');

      if (!isWebhookRoute && !isAllowedSameOriginPost(request)) {
        return applySecurityHeaders(
          NextResponse.json({ detail: 'Cross-site request blocked.' }, { status: 403 })
        );
      }

      const contentType = (request.headers.get('content-type') || '').toLowerCase();
      const validContentType = isOcrUploadRoute
        ? contentType.includes('multipart/form-data')
        : isWebhookRoute
        ? contentType.includes('application/json') || contentType.includes('application/x-www-form-urlencoded')
        : contentType.includes('application/json');

      if (!validContentType) {
        return applySecurityHeaders(
          NextResponse.json(
            {
              detail: isOcrUploadRoute
                ? 'Content-Type must be multipart/form-data.'
                : 'Content-Type must be application/json.',
            },
            { status: 415 }
          )
        );
      }

      const maxLen = isOcrUploadRoute
        ? 6 * 1024 * 1024
        : isAuthRoute
        ? MAX_AUTH_CONTENT_LENGTH
        : MAX_API_CONTENT_LENGTH;
      const contentLengthHeader = request.headers.get('content-length');
      if (contentLengthHeader) {
        const len = parseInt(contentLengthHeader, 10);
        if (!Number.isNaN(len) && len > maxLen) {
          return applySecurityHeaders(
            NextResponse.json({ detail: 'Request payload exceeds maximum allowed size.' }, { status: 413 })
          );
        }
      }
    }

    const clientIp = getClientIp(request);
    const limit = isAuthRoute ? AUTH_MAX_REQUESTS_PER_WINDOW : API_MAX_REQUESTS_PER_WINDOW;
    const scope = isAuthRoute ? 'auth' : 'api';
    const { allowed, remaining, retryAfter } = checkEdgeRateLimit(`${scope}:${clientIp}`, limit);

    if (!allowed) {
      const rateResp = NextResponse.json(
        {
          detail: `Too many requests. Please wait ${retryAfter} seconds and try again.`,
          retry_after_seconds: retryAfter,
        },
        { status: 429 }
      );
      rateResp.headers.set('Retry-After', String(retryAfter));
      rateResp.headers.set('X-RateLimit-Remaining', '0');
      return applySecurityHeaders(rateResp);
    }

    const response = NextResponse.next();
    response.headers.set('X-RateLimit-Remaining', String(remaining));
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return applySecurityHeaders(response);
  }

  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};

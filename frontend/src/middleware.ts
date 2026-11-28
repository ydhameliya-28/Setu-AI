import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Edge Security Middleware for Setu AI (Next.js / Vercel)
 * - Blocks common exploit/scanner probes (.env, .git, wp-admin, path traversal, null bytes)
 * - Sliding-window rate limiting on /auth/* endpoints per client IP
 * - Enforces JSON Content-Type and max payload size on /auth/* POST requests
 * - Applies OWASP security headers on dynamic responses
 */

const RATE_WINDOW_MS = 60_000;
const AUTH_MAX_REQUESTS_PER_WINDOW = 30;
const MAX_AUTH_CONTENT_LENGTH = 16_384; // 16 KB

const ipRequestLog = new Map<string, number[]>();
let lastPrune = Date.now();

const BLOCKED_PROBE_PATTERNS = [
  '/.env',
  '/.git',
  '/.htaccess',
  '/.htpasswd',
  '/wp-admin',
  '/wp-login',
  '/wp-content',
  '/phpmyadmin',
  '/phpinfo',
  '/xmlrpc.php',
  '/actuator',
  '/server-status',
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

function checkEdgeRateLimit(ip: string): { allowed: boolean; remaining: number; retryAfter: number } {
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

  const timestamps = (ipRequestLog.get(ip) || []).filter((t) => t > cutoff);
  if (timestamps.length >= AUTH_MAX_REQUESTS_PER_WINDOW) {
    const retryAfter = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - timestamps[0])) / 1000));
    return { allowed: false, remaining: 0, retryAfter };
  }

  timestamps.push(now);
  ipRequestLog.set(ip, timestamps);
  return { allowed: true, remaining: AUTH_MAX_REQUESTS_PER_WINDOW - timestamps.length, retryAfter: 0 };
}

function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-DNS-Prefetch-Control', 'off');
  return response;
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const lowerPath = pathname.toLowerCase();

  // 1. Block path traversal, null-byte injection, and scanner probes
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

  // 2. Protect /auth/* endpoints with payload checks and IP rate limiting
  if (lowerPath.startsWith('/auth/')) {
    if (request.method === 'POST' && lowerPath !== '/auth/logout') {
      const contentType = (request.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) {
        return applySecurityHeaders(
          NextResponse.json(
            { detail: 'Content-Type must be application/json.' },
            { status: 415 }
          )
        );
      }

      const contentLengthHeader = request.headers.get('content-length');
      if (contentLengthHeader) {
        const len = parseInt(contentLengthHeader, 10);
        if (!Number.isNaN(len) && len > MAX_AUTH_CONTENT_LENGTH) {
          return applySecurityHeaders(
            NextResponse.json(
              { detail: 'Request payload exceeds maximum allowed size.' },
              { status: 413 }
            )
          );
        }
      }
    }

    const clientIp = getClientIp(request);
    const { allowed, remaining, retryAfter } = checkEdgeRateLimit(clientIp);
    if (!allowed) {
      const rateResp = NextResponse.json(
        {
          detail: `Too many authentication requests. Please wait ${retryAfter} seconds and try again.`,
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

  const response = NextResponse.next();
  return applySecurityHeaders(response);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};

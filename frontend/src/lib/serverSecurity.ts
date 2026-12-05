import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  consumeDbNonce,
  getDbLockoutStatus,
  recordDbAuthFailure,
  clearDbAuthLockout,
  recordSecurityAuditEvent,
} from './db';

/**
 * Cryptographic & Input Security Utilities for Setu AI Next.js API Routes
 * Implements:
 * - HMAC-SHA256 stateless token signing & constant-time verification
 * - PBKDF2-HMAC-SHA256 PIN/password hashing (100,000 iterations)
 * - RFC 7519 HS256 JWT issuance & verification
 * - Cryptographically random 4-digit OTP generation + signed challenge tokens
 * - Anti-bot CAPTCHA HMAC verification with replay prevention
 * - Genuine Indian mobile number, disposable email, honeypot & XSS sanitization
 * - Brute-force lockout tracking (per-phone + signed cookie counter)
 */

const SESSION_COOKIE = 'setu_session';
const OTP_COOKIE = 'setu_otp_challenge';
const CRED_COOKIE = 'setu_reg_cred';
const LOCK_COOKIE = 'setu_auth_lock';

const usedNonces = new Map<string, number>();
const phoneFailures = new Map<string, { count: number; lockUntil: number }>();
const otpSendHistory = new Map<string, number[]>();

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'tempmail.com', 'guerrillamail.com', '10minutemail.com', 'mailinator.com',
  'trashmail.com', 'yopmail.com', 'dispostable.com', 'fakeinbox.com',
  'sharklasers.com', 'getnada.com', 'temp-mail.org', 'throwawaymail.com',
  'crazymailing.com', 'maildrop.cc', 'nada.ltd', 'mohmal.com', 'burnermail.io',
  'inboxkitten.com', 'tempail.com', 'mytemp.email', 'generator.email',
  'disposablemail.com', 'moakt.com', 'dropmail.me', 'fakemailgenerator.com',
  'emailondeck.com', 'guerrillamailblock.com', 'guerrillamail.net', 'guerrillamail.org',
]);

function getServerSecret(): string {
  const configured = process.env.SETU_AUTH_SECRET || process.env.JWT_SECRET_KEY;
  if (configured && configured.length >= 16) {
    return configured;
  }
  const dbEntropy =
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL ||
    process.env.STORAGE_POSTGRES_URL ||
    process.env.NEON_DATABASE_URL ||
    '';
  const dbDigest = dbEntropy ? crypto.createHash('sha256').update(dbEntropy).digest('hex') : '';
  const deploySeed = [
    process.env.VERCEL_DEPLOYMENT_ID || 'local-dev',
    process.env.VERCEL_GIT_COMMIT_SHA || 'setu-local',
    process.env.VERCEL_PROJECT_ID || 'setu-ai',
    dbDigest,
  ].join(':');
  return crypto.createHash('sha256').update(`setu-ai-hmac-key::${deploySeed}`).digest('hex');
}

export function getClientIpHash(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const rawIp = forwarded
    ? forwarded.split(',')[0].trim()
    : request.headers.get('x-real-ip')?.trim() || request.ip || '127.0.0.1';
  return crypto.createHmac('sha256', getServerSecret()).update(rawIp).digest('hex').slice(0, 32);
}

function b64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64UrlDecode(str: string): Buffer {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  return Buffer.from(str.replace(/-/g, '+').replace(/_/g, '/') + pad, 'base64');
}

function signHmac(message: string): string {
  return b64UrlEncode(crypto.createHmac('sha256', getServerSecret()).update(message).digest());
}

function timingSafeStrEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function pruneMaps(nowSec: number) {
  if (usedNonces.size > 1000) {
    usedNonces.forEach((exp, key) => {
      if (exp < nowSec) usedNonces.delete(key);
    });
  }
}

// ==============================================================================
// 1. Input Validation, Honeypot & Sanitization
// ==============================================================================

export function sanitizeText(value: unknown, maxLength = 80): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F<>`"'\\]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isBotTrapTriggered(botTrap: unknown): boolean {
  return typeof botTrap === 'string' && botTrap.trim().length > 0;
}

export function cleanPhoneNumber(rawPhone: unknown): string {
  if (typeof rawPhone !== 'string') return '';
  let digits = rawPhone.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1);
  }
  return digits;
}

export function validateIndianPhone(rawPhone: unknown): { valid: boolean; clean: string; error?: string } {
  const clean = cleanPhoneNumber(rawPhone);
  if (clean.length !== 10) {
    return { valid: false, clean, error: 'Mobile number must be exactly 10 digits.' };
  }
  if (!/^[6-9]/.test(clean)) {
    return { valid: false, clean, error: 'Indian mobile numbers must start with 6, 7, 8, or 9.' };
  }
  if (/^(\d)\1{9}$/.test(clean)) {
    return { valid: false, clean, error: 'Repetitive dummy mobile numbers are not permitted.' };
  }
  const dummySequences = new Set([
    '1234567890', '0123456789', '9876543210', '0987654321',
    '9898989898', '9090909090', '9191919191', '9000000000',
  ]);
  if (dummySequences.has(clean)) {
    return { valid: false, clean, error: 'Invalid sequential or dummy mobile number.' };
  }
  if (new Set(clean.split('')).size < 3) {
    return { valid: false, clean, error: 'Mobile number appears to be patterned or invalid.' };
  }
  return { valid: true, clean };
}

export function validateGenuineEmail(email: unknown): { valid: boolean; clean?: string; error?: string } {
  if (email === undefined || email === null || (typeof email === 'string' && !email.trim())) {
    return { valid: true };
  }
  if (typeof email !== 'string') {
    return { valid: false, error: 'Invalid email format.' };
  }
  const clean = email.trim().toLowerCase().slice(0, 120);
  if (!/^[a-z0-9_.+-]+@[a-z0-9-]+\.[a-z0-9-.]+$/.test(clean)) {
    return { valid: false, error: 'Please provide a valid email address format.' };
  }
  const domain = clean.split('@').pop() || '';
  if (
    DISPOSABLE_EMAIL_DOMAINS.has(domain) ||
    Array.from(DISPOSABLE_EMAIL_DOMAINS).some((d) => clean.endsWith(`.${d}`))
  ) {
    return { valid: false, error: 'Disposable or temporary email domains are not permitted.' };
  }
  return { valid: true, clean };
}

export function validatePinStrength(rawPin: unknown, strictRegistration = false): { valid: boolean; pin: string; error?: string } {
  if (typeof rawPin !== 'string') {
    return { valid: false, pin: '', error: 'Secret PIN is required.' };
  }
  const pin = rawPin.trim();
  if (pin.length < 4 || pin.length > 32) {
    return { valid: false, pin: '', error: 'Secret PIN must be between 4 and 32 characters.' };
  }
  if (strictRegistration) {
    if (/^(\d)\1+$/.test(pin)) {
      return { valid: false, pin: '', error: 'Please choose a stronger PIN (avoid all identical digits like 0000 or 1111).' };
    }
  } else if (pin === '0000') {
    return { valid: false, pin: '', error: 'Invalid PIN format.' };
  }
  return { valid: true, pin };
}

// ==============================================================================
// 2. PBKDF2 Password / PIN Hashing
// ==============================================================================

export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(pin, Buffer.from(salt, 'hex'), 100_000, 32, 'sha256').toString('hex');
  return `pbkdf2:sha256:100000$${salt}$${hash}`;
}

export function verifyPinHash(plainPin: string, storedHash: string): boolean {
  try {
    const parts = storedHash.split('$');
    if (parts.length !== 3 || !parts[0].startsWith('pbkdf2:sha256:')) return false;
    const iterations = parseInt(parts[0].split(':')[2], 10);
    if (!Number.isFinite(iterations) || iterations < 10_000) return false;
    const salt = Buffer.from(parts[1], 'hex');
    const computed = crypto.pbkdf2Sync(plainPin, salt, iterations, 32, 'sha256').toString('hex');
    return timingSafeStrEqual(parts[2], computed);
  } catch {
    return false;
  }
}

// ==============================================================================
// 3. Signed CAPTCHA Challenge (Stateless HMAC-SHA256 + Replay Protection)
// ==============================================================================

export function createSignedCaptcha(): {
  captcha_id: string;
  question: string;
  expires_in: number;
  message: string;
} {
  const op = crypto.randomInt(0, 2) === 0 ? '+' : '-';
  let n1 = crypto.randomInt(6, 21);
  let n2 = crypto.randomInt(2, 10);
  if (op === '-' && n1 < n2) {
    [n1, n2] = [n2, n1];
  }
  const ans = op === '+' ? n1 + n2 : n1 - n2;
  const salt = crypto.randomBytes(8).toString('hex');
  const nonce = crypto.randomBytes(8).toString('hex');
  const exp = Math.floor(Date.now() / 1000) + 300;
  const sh = crypto.createHash('sha256').update(`${salt}:${ans}:${getServerSecret()}`).digest('hex');

  const payloadB64 = b64UrlEncode(JSON.stringify({ sh, salt, exp, nonce }));
  const sigB64 = signHmac(payloadB64);

  return {
    captcha_id: `${payloadB64}.${sigB64}`,
    question: `${n1} ${op} ${n2} = ?`,
    expires_in: 300,
    message: 'Solve security challenge to proceed',
  };
}

export function verifySignedCaptcha(
  captchaId: unknown,
  solution: unknown,
  consumeNonce = true
): { valid: boolean; error?: string } {
  if (typeof captchaId !== 'string' || typeof solution !== 'string' || !captchaId.trim() || !solution.trim()) {
    return { valid: false, error: 'Anti-bot security challenge is required.' };
  }
  const parts = captchaId.split('.');
  if (parts.length !== 2) {
    return { valid: false, error: 'Invalid security challenge token.' };
  }
  const [payloadB64, sigB64] = parts;
  const expectedSig = signHmac(payloadB64);
  if (!timingSafeStrEqual(sigB64, expectedSig)) {
    return { valid: false, error: 'Security challenge signature mismatch. Please refresh and try again.' };
  }

  try {
    const payload = JSON.parse(b64UrlDecode(payloadB64).toString('utf8')) as {
      sh: string;
      salt: string;
      exp: number;
      nonce: string;
    };
    const nowSec = Math.floor(Date.now() / 1000);
    pruneMaps(nowSec);

    if (nowSec > payload.exp) {
      return { valid: false, error: 'Security challenge expired. Please click Change to get a new question.' };
    }
    if (usedNonces.has(payload.nonce)) {
      return { valid: false, error: 'Security challenge already used. Please click Change for a fresh question.' };
    }

    const computedHash = crypto
      .createHash('sha256')
      .update(`${payload.salt}:${solution.trim()}:${getServerSecret()}`)
      .digest('hex');
    if (!timingSafeStrEqual(payload.sh, computedHash)) {
      return { valid: false, error: 'Incorrect answer to the security checkpoint.' };
    }

    if (consumeNonce) {
      usedNonces.set(payload.nonce, payload.exp + 120);
    }
    return { valid: true };
  } catch {
    return { valid: false, error: 'Could not verify security challenge.' };
  }
}

export async function verifyAndConsumeSignedCaptcha(
  captchaId: unknown,
  solution: unknown
): Promise<{ valid: boolean; error?: string }> {
  const check = verifySignedCaptcha(captchaId, solution, true);
  if (!check.valid) return check;
  try {
    const [payloadB64] = String(captchaId).split('.');
    const payload = JSON.parse(b64UrlDecode(payloadB64).toString('utf8')) as { nonce: string; exp: number };
    const fresh = await consumeDbNonce(payload.nonce, 'captcha', payload.exp);
    if (!fresh) {
      return { valid: false, error: 'Security challenge already used. Please click Change for a fresh question.' };
    }
  } catch {
    return { valid: false, error: 'Could not verify security challenge.' };
  }
  return { valid: true };
}

// ==============================================================================
// 4. Cryptographic OTP Challenge + Rate Limiting + Brute-Force Lockout
// ==============================================================================

export function checkOtpSendVelocity(phone: string): { allowed: boolean; error?: string; retryAfter?: number } {
  const nowSec = Math.floor(Date.now() / 1000);
  const lock = phoneFailures.get(phone);
  if (lock && nowSec < lock.lockUntil) {
    const wait = lock.lockUntil - nowSec;
    return {
      allowed: false,
      error: `Too many failed attempts. Please wait ${wait} seconds before trying again.`,
      retryAfter: wait,
    };
  }

  const recent = (otpSendHistory.get(phone) || []).filter((ts) => nowSec - ts < 3600);
  if (recent.length > 0 && nowSec - recent[recent.length - 1] < 15) {
    const wait = 15 - (nowSec - recent[recent.length - 1]);
    return {
      allowed: false,
      error: `Please wait ${wait} seconds before requesting another OTP.`,
      retryAfter: wait,
    };
  }
  if (recent.length >= 8) {
    const wait = 3600 - (nowSec - recent[0]);
    return {
      allowed: false,
      error: 'Hourly OTP limit reached for this number. Please try again later.',
      retryAfter: Math.max(60, wait),
    };
  }

  recent.push(nowSec);
  otpSendHistory.set(phone, recent);
  return { allowed: true };
}

export function createOtpChallenge(phone: string): {
  otp: string;
  otpToken: string;
  expiresIn: number;
} {
  const otp = String(crypto.randomInt(1000, 10000));
  const salt = crypto.randomBytes(8).toString('hex');
  const nonce = crypto.randomBytes(8).toString('hex');
  const exp = Math.floor(Date.now() / 1000) + 300;
  const oh = crypto.createHash('sha256').update(`${salt}:${phone}:${otp}:${getServerSecret()}`).digest('hex');

  const payloadB64 = b64UrlEncode(JSON.stringify({ ph: phone, oh, salt, exp, n: nonce }));
  const sigB64 = signHmac(payloadB64);

  return {
    otp,
    otpToken: `${payloadB64}.${sigB64}`,
    expiresIn: 300,
  };
}

export function verifyOtpChallengeToken(
  phone: string,
  submittedOtp: string,
  tokenFromClientOrCookie: string | undefined
): { valid: boolean; error?: string } {
  const nowSec = Math.floor(Date.now() / 1000);
  const lock = phoneFailures.get(phone);
  if (lock && nowSec < lock.lockUntil) {
    const wait = lock.lockUntil - nowSec;
    return { valid: false, error: `Verification temporarily locked due to failed attempts. Try again in ${wait}s.` };
  }

  if (!tokenFromClientOrCookie || !submittedOtp) {
    return { valid: false, error: 'OTP challenge expired or missing. Please request a fresh OTP.' };
  }

  const parts = tokenFromClientOrCookie.split('.');
  if (parts.length !== 2) {
    return { valid: false, error: 'Invalid OTP session token. Please request a new OTP.' };
  }

  const [payloadB64, sigB64] = parts;
  if (!timingSafeStrEqual(sigB64, signHmac(payloadB64))) {
    return { valid: false, error: 'Tampered OTP token detected. Please request a new OTP.' };
  }

  try {
    const payload = JSON.parse(b64UrlDecode(payloadB64).toString('utf8')) as {
      ph: string;
      oh: string;
      salt: string;
      exp: number;
      n: string;
    };

    if (nowSec > payload.exp) {
      return { valid: false, error: 'OTP has expired. Please request a new 4-digit OTP.' };
    }
    if (payload.ph !== phone) {
      return { valid: false, error: 'Phone number does not match the OTP challenge.' };
    }
    if (usedNonces.has(payload.n)) {
      return { valid: false, error: 'This OTP has already been used. Please request a new OTP.' };
    }

    const computedHash = crypto
      .createHash('sha256')
      .update(`${payload.salt}:${phone}:${submittedOtp.trim()}:${getServerSecret()}`)
      .digest('hex');

    if (!timingSafeStrEqual(payload.oh, computedHash)) {
      const prev = phoneFailures.get(phone) || { count: 0, lockUntil: 0 };
      const nextCount = prev.count + 1;
      const lockUntil = nextCount >= 5 ? nowSec + 300 : 0;
      phoneFailures.set(phone, { count: nextCount, lockUntil });
      if (lockUntil > 0) {
        return { valid: false, error: 'Too many invalid OTP attempts. Locked for 5 minutes.' };
      }
      return { valid: false, error: `Invalid OTP code. ${5 - nextCount} attempt(s) remaining.` };
    }

    usedNonces.set(payload.n, payload.exp + 120);
    phoneFailures.delete(phone);
    return { valid: true };
  } catch {
    return { valid: false, error: 'Failed to verify OTP challenge.' };
  }
}

// ==============================================================================
// 5. HS256 JWT Session Tokens & Signed Credential/Lockout Cookies
// ==============================================================================

export interface SessionUser {
  id: number;
  phone_number: string;
  full_name: string;
  email?: string;
  state: string;
  district: string;
}

export function signJwt(user: SessionUser, expiresInSeconds = 60 * 60 * 24 * 7): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const headerB64 = b64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadB64 = b64UrlEncode(
    JSON.stringify({
      sub: String(user.id),
      phone_number: user.phone_number,
      full_name: user.full_name,
      state: user.state,
      district: user.district,
      iat: nowSec,
      exp: nowSec + expiresInSeconds,
    })
  );
  const sigB64 = signHmac(`${headerB64}.${payloadB64}`);
  return `${headerB64}.${payloadB64}.${sigB64}`;
}

export function verifyJwt(token: string | undefined | null): { valid: boolean; user?: SessionUser; error?: string } {
  if (!token || typeof token !== 'string') {
    return { valid: false, error: 'Missing authentication token.' };
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    return { valid: false, error: 'Invalid token structure.' };
  }
  const [headerB64, payloadB64, sigB64] = parts;
  const expectedSig = signHmac(`${headerB64}.${payloadB64}`);
  if (!timingSafeStrEqual(sigB64, expectedSig)) {
    return { valid: false, error: 'Invalid token signature.' };
  }
  try {
    const payload = JSON.parse(b64UrlDecode(payloadB64).toString('utf8'));
    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === 'number' && nowSec > payload.exp) {
      return { valid: false, error: 'Session expired. Please sign in again.' };
    }
    return {
      valid: true,
      user: {
        id: Number(payload.sub) || 1,
        phone_number: String(payload.phone_number || ''),
        full_name: String(payload.full_name || 'Farmer'),
        state: String(payload.state || 'Gujarat'),
        district: String(payload.district || 'Rajkot'),
      },
    };
  } catch {
    return { valid: false, error: 'Invalid session payload.' };
  }
}

export function signCredentialCookieValue(phone: string, pinHash: string, user: SessionUser): string {
  const payloadB64 = b64UrlEncode(JSON.stringify({ ph: phone, hash: pinHash, user }));
  return `${payloadB64}.${signHmac(payloadB64)}`;
}

export function verifyCredentialCookieValue(
  rawCookie: string | undefined
): { phone: string; pinHash: string; user: SessionUser } | null {
  if (!rawCookie) return null;
  const parts = rawCookie.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!timingSafeStrEqual(sigB64, signHmac(payloadB64))) return null;
  try {
    const parsed = JSON.parse(b64UrlDecode(payloadB64).toString('utf8'));
    return { phone: parsed.ph, pinHash: parsed.hash, user: parsed.user };
  } catch {
    return null;
  }
}

export function signLockoutCookieValue(phone: string, count: number, lockUntil: number): string {
  const payloadB64 = b64UrlEncode(JSON.stringify({ ph: phone, count, lockUntil }));
  return `${payloadB64}.${signHmac(payloadB64)}`;
}

export function verifyLockoutCookieValue(
  rawCookie: string | undefined,
  phone: string
): { count: number; lockUntil: number } {
  if (!rawCookie) return { count: 0, lockUntil: 0 };
  const parts = rawCookie.split('.');
  if (parts.length !== 2) return { count: 0, lockUntil: 0 };
  const [payloadB64, sigB64] = parts;
  if (!timingSafeStrEqual(sigB64, signHmac(payloadB64))) return { count: 0, lockUntil: 0 };
  try {
    const parsed = JSON.parse(b64UrlDecode(payloadB64).toString('utf8'));
    if (parsed.ph !== phone) return { count: 0, lockUntil: 0 };
    return { count: Number(parsed.count) || 0, lockUntil: Number(parsed.lockUntil) || 0 };
  } catch {
    return { count: 0, lockUntil: 0 };
  }
}

export function isHttpsRequest(request?: { headers: { get(name: string): string | null }; nextUrl?: { protocol: string } }): boolean {
  if (!request) return process.env.NODE_ENV === 'production';
  const proto = request.headers.get('x-forwarded-proto') || request.nextUrl?.protocol || '';
  return proto.startsWith('https');
}

export function setCookieOptions(maxAgeSeconds: number, secure = process.env.NODE_ENV === 'production') {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure,
    path: '/',
    maxAge: maxAgeSeconds,
  };
}

export function setSessionCookie(response: NextResponse, token: string, secure = process.env.NODE_ENV === 'production'): void {
  response.cookies.set(SESSION_COOKIE, token, setCookieOptions(60 * 60 * 24 * 7, secure));
}

export function clearAuthCookies(response: NextResponse, secure = process.env.NODE_ENV === 'production'): void {
  response.cookies.set(SESSION_COOKIE, '', setCookieOptions(0, secure));
  response.cookies.set(OTP_COOKIE, '', setCookieOptions(0, secure));
}

export async function parseAuthJsonBody(
  request: NextRequest,
  botMessage = 'Automated bot activity blocked.'
): Promise<{ body: Record<string, any> } | { error: NextResponse }> {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return { error: NextResponse.json({ detail: 'Invalid JSON request body.' }, { status: 400 }) };
  }
  if (isBotTrapTriggered(body.bot_trap)) {
    await recordSecurityAuditEvent({
      event_type: 'bot_trap_triggered',
      phone: typeof body.phone_number === 'string' ? body.phone_number : undefined,
      ip_hash: getClientIpHash(request),
      status: 'blocked',
      detail: botMessage,
    });
    return { error: NextResponse.json({ detail: botMessage }, { status: 403 }) };
  }
  return { body };
}

export async function checkPhoneAuthLockout(
  request: NextRequest,
  phone: string,
  detailPrefix = 'Too many failed verification attempts. Try again'
): Promise<{ nowSec: number; count: number; lockUntil: number; lockedResponse?: NextResponse }> {
  const nowSec = Math.floor(Date.now() / 1000);
  const cookieLock = verifyLockoutCookieValue(request.cookies.get(LOCK_COOKIE)?.value, phone);
  const dbLock = await getDbLockoutStatus(phone);
  const lockUntil = Math.max(cookieLock.lockUntil, dbLock.lockUntilSec);
  const count = Math.max(cookieLock.count, dbLock.count);

  if (nowSec < lockUntil) {
    const wait = lockUntil - nowSec;
    return {
      nowSec,
      count,
      lockUntil,
      lockedResponse: NextResponse.json(
        { detail: `${detailPrefix} in ${wait} seconds.` },
        { status: 429, headers: { 'Retry-After': String(wait) } }
      ),
    };
  }
  return { nowSec, count, lockUntil };
}

export async function buildLockoutFailureResponse(
  request: NextRequest,
  phone: string,
  prevCount: number,
  nowSec: number,
  secure: boolean,
  attemptMessage: string,
  lockedMessage: string,
  eventType = 'auth_failure'
): Promise<NextResponse> {
  const dbRes = await recordDbAuthFailure(phone);
  const nextCount = Math.max(prevCount + 1, dbRes.count);
  const lockUntil = Math.max(nextCount >= 5 ? nowSec + 300 : 0, dbRes.lockUntilSec);

  await recordSecurityAuditEvent({
    event_type: lockUntil > 0 ? `${eventType}_locked` : eventType,
    phone,
    ip_hash: getClientIpHash(request),
    status: lockUntil > 0 ? 'locked' : 'failed',
    detail: lockUntil > 0 ? lockedMessage : attemptMessage,
  });

  const errResp = NextResponse.json(
    { detail: lockUntil > 0 ? lockedMessage : attemptMessage },
    { status: lockUntil > 0 ? 429 : 401 }
  );
  errResp.cookies.set(LOCK_COOKIE, signLockoutCookieValue(phone, nextCount, lockUntil), setCookieOptions(600, secure));
  return errResp;
}

export async function consumeOtpNonceIfValid(
  phone: string,
  submittedOtp: string,
  tokenFromClientOrCookie: string | undefined
): Promise<{ valid: boolean; error?: string }> {
  const check = verifyOtpChallengeToken(phone, submittedOtp, tokenFromClientOrCookie);
  if (!check.valid) return check;
  try {
    const [payloadB64] = String(tokenFromClientOrCookie).split('.');
    const payload = JSON.parse(b64UrlDecode(payloadB64).toString('utf8')) as { n: string; exp: number };
    const fresh = await consumeDbNonce(payload.n, 'otp', payload.exp);
    if (!fresh) {
      return { valid: false, error: 'This OTP has already been used. Please request a new OTP.' };
    }
  } catch {
    return { valid: false, error: 'Failed to verify OTP challenge.' };
  }
  return { valid: true };
}

export { clearDbAuthLockout, recordSecurityAuditEvent };

export function mapRecordToSessionUser(record: {
  id: number;
  phone_number: string;
  full_name?: string | null;
  email?: string | null;
  state?: string | null;
  district?: string | null;
}): SessionUser {
  return {
    id: record.id,
    phone_number: record.phone_number,
    full_name: record.full_name || `Farmer ${record.phone_number.slice(-4)}`,
    ...(record.email ? { email: record.email } : {}),
    state: record.state || 'Gujarat',
    district: record.district || 'Rajkot',
  };
}

export function buildAuthSessionResponse(options: {
  request: NextRequest;
  user: SessionUser;
  message: string;
  savedToDatabase?: boolean;
  credentialCookie?: string;
  clearOtpCookie?: boolean;
}): NextResponse {
  const token = signJwt(options.user);
  const body: Record<string, unknown> = {
    access_token: token,
    token_type: 'bearer',
    user: options.user,
    message: options.message,
  };
  if (typeof options.savedToDatabase === 'boolean') {
    body.saved_to_database = options.savedToDatabase;
  }

  const response = NextResponse.json(body);
  const secure = isHttpsRequest(options.request);
  setSessionCookie(response, token, secure);
  if (options.credentialCookie) {
    response.cookies.set(CRED_COOKIE, options.credentialCookie, setCookieOptions(60 * 60 * 24 * 30, secure));
  }
  if (options.clearOtpCookie) {
    response.cookies.set(OTP_COOKIE, '', setCookieOptions(0, secure));
  }
  response.cookies.set(LOCK_COOKIE, '', setCookieOptions(0, secure));
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  return response;
}

export { SESSION_COOKIE, OTP_COOKIE, CRED_COOKIE, LOCK_COOKIE };

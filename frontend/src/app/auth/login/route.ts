import { NextRequest, NextResponse } from 'next/server';
import {
  isBotTrapTriggered,
  validateIndianPhone,
  validatePinStrength,
  verifyPinHash,
  verifyCredentialCookieValue,
  verifyLockoutCookieValue,
  signLockoutCookieValue,
  signJwt,
  setSessionCookie,
  setCookieOptions,
  isHttpsRequest,
  CRED_COOKIE,
  LOCK_COOKIE,
} from '../../../lib/serverSecurity';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ detail: 'Invalid JSON request body.' }, { status: 400 });
    }

    if (isBotTrapTriggered(body.bot_trap)) {
      return NextResponse.json({ detail: 'Automated bot activity blocked.' }, { status: 403 });
    }

    const phoneCheck = validateIndianPhone(body.phone_number);
    if (!phoneCheck.valid) {
      return NextResponse.json({ detail: phoneCheck.error }, { status: 400 });
    }

    const pinCheck = validatePinStrength(body.password, false);
    if (!pinCheck.valid) {
      return NextResponse.json({ detail: pinCheck.error }, { status: 400 });
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const cookieLock = verifyLockoutCookieValue(request.cookies.get(LOCK_COOKIE)?.value, phoneCheck.clean);
    if (nowSec < cookieLock.lockUntil) {
      const wait = cookieLock.lockUntil - nowSec;
      return NextResponse.json(
        { detail: `Too many failed login attempts. Try again in ${wait} seconds.` },
        { status: 429, headers: { 'Retry-After': String(wait) } }
      );
    }

    const existingCred = verifyCredentialCookieValue(request.cookies.get(CRED_COOKIE)?.value);
    if (existingCred && existingCred.phone === phoneCheck.clean) {
      if (!verifyPinHash(pinCheck.pin, existingCred.pinHash)) {
        const nextCount = cookieLock.count + 1;
        const lockUntil = nextCount >= 5 ? nowSec + 300 : 0;
        const errResp = NextResponse.json(
          {
            detail:
              lockUntil > 0
                ? 'Too many incorrect PIN attempts. Account locked for 5 minutes.'
                : `Invalid mobile number or secret PIN. ${5 - nextCount} attempt(s) remaining.`,
          },
          { status: lockUntil > 0 ? 429 : 401 }
        );
        errResp.cookies.set(LOCK_COOKIE, signLockoutCookieValue(phoneCheck.clean, nextCount, lockUntil), setCookieOptions(600, isHttpsRequest(request)));
        return errResp;
      }
    }

    const user =
      existingCred && existingCred.phone === phoneCheck.clean
        ? existingCred.user
        : {
            id: 1,
            phone_number: phoneCheck.clean,
            full_name: 'Farmer',
            state: 'Gujarat',
            district: 'Rajkot',
          };

    const token = signJwt(user);
    const response = NextResponse.json({
      access_token: token,
      token_type: 'bearer',
      user,
      message: 'Login successful',
    });

    const secure = isHttpsRequest(request);
    setSessionCookie(response, token, secure);
    response.cookies.set(LOCK_COOKIE, '', setCookieOptions(0, secure));
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return response;
  } catch {
    return NextResponse.json({ detail: 'Login failed. Please check your credentials.' }, { status: 400 });
  }
}

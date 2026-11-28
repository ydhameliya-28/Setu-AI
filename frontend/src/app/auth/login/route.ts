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
import { isDatabaseConfigured, findUserByPhone, updateLastLogin } from '../../../lib/db';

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

    const secure = isHttpsRequest(request);
    const failWithLockout = (message: string) => {
      const nextCount = cookieLock.count + 1;
      const lockUntil = nextCount >= 5 ? nowSec + 300 : 0;
      const errResp = NextResponse.json(
        {
          detail:
            lockUntil > 0
              ? 'Too many incorrect PIN attempts. Account locked for 5 minutes.'
              : `${message} ${5 - nextCount} attempt(s) remaining.`,
        },
        { status: lockUntil > 0 ? 429 : 401 }
      );
      errResp.cookies.set(LOCK_COOKIE, signLockoutCookieValue(phoneCheck.clean, nextCount, lockUntil), setCookieOptions(600, secure));
      return errResp;
    };

    const existingCred = verifyCredentialCookieValue(request.cookies.get(CRED_COOKIE)?.value);
    let user =
      existingCred && existingCred.phone === phoneCheck.clean
        ? existingCred.user
        : {
            id: 1,
            phone_number: phoneCheck.clean,
            full_name: `Farmer ${phoneCheck.clean.slice(-4)}`,
            state: 'Gujarat',
            district: 'Rajkot',
          };

    if (isDatabaseConfigured()) {
      const dbUser = await findUserByPhone(phoneCheck.clean);
      if (dbUser) {
        if (dbUser.is_active === false) {
          return NextResponse.json({ detail: 'This account is deactivated.' }, { status: 403 });
        }
        if (dbUser.password_hash) {
          if (!verifyPinHash(pinCheck.pin, dbUser.password_hash)) {
            return failWithLockout('Invalid mobile number or secret PIN.');
          }
        } else if (existingCred && existingCred.phone === phoneCheck.clean) {
          if (!verifyPinHash(pinCheck.pin, existingCred.pinHash)) {
            return failWithLockout('Invalid mobile number or secret PIN.');
          }
        }
        await updateLastLogin(phoneCheck.clean);
        user = {
          id: dbUser.id,
          phone_number: dbUser.phone_number,
          full_name: dbUser.full_name || `Farmer ${dbUser.phone_number.slice(-4)}`,
          state: dbUser.state || 'Gujarat',
          district: dbUser.district || 'Rajkot',
        };
      } else {
        return NextResponse.json(
          { detail: 'No account found with this mobile number. Please register first or sign in with OTP.' },
          { status: 401 }
        );
      }
    } else if (existingCred && existingCred.phone === phoneCheck.clean) {
      if (!verifyPinHash(pinCheck.pin, existingCred.pinHash)) {
        return failWithLockout('Invalid mobile number or secret PIN.');
      }
    }

    const token = signJwt(user);
    const response = NextResponse.json({
      access_token: token,
      token_type: 'bearer',
      user,
      message: 'Login successful',
    });

    setSessionCookie(response, token, secure);
    response.cookies.set(LOCK_COOKIE, '', setCookieOptions(0, secure));
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return response;
  } catch {
    return NextResponse.json({ detail: 'Login failed. Please check your credentials.' }, { status: 400 });
  }
}

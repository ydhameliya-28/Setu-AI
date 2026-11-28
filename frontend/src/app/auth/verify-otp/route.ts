import { NextRequest, NextResponse } from 'next/server';
import {
  isBotTrapTriggered,
  validateIndianPhone,
  verifyOtpChallengeToken,
  verifyCredentialCookieValue,
  verifyLockoutCookieValue,
  signLockoutCookieValue,
  signJwt,
  setSessionCookie,
  setCookieOptions,
  isHttpsRequest,
  OTP_COOKIE,
  CRED_COOKIE,
  LOCK_COOKIE,
} from '../../../lib/serverSecurity';
import { isDatabaseConfigured, upsertVerifiedOtpUser } from '../../../lib/db';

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

    const submittedOtp = typeof body.otp_code === 'string' ? body.otp_code.trim() : '';
    if (!/^\d{4}$/.test(submittedOtp)) {
      return NextResponse.json({ detail: 'Please enter a valid 4-digit OTP code.' }, { status: 400 });
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const cookieLock = verifyLockoutCookieValue(request.cookies.get(LOCK_COOKIE)?.value, phoneCheck.clean);
    if (nowSec < cookieLock.lockUntil) {
      const wait = cookieLock.lockUntil - nowSec;
      return NextResponse.json(
        { detail: `Account temporarily locked due to failed attempts. Try again in ${wait} seconds.` },
        { status: 429, headers: { 'Retry-After': String(wait) } }
      );
    }

    const challengeToken = request.cookies.get(OTP_COOKIE)?.value || (typeof body.otp_token === 'string' ? body.otp_token : undefined);
    const otpCheck = verifyOtpChallengeToken(phoneCheck.clean, submittedOtp, challengeToken);
    if (!otpCheck.valid) {
      const nextCount = cookieLock.count + 1;
      const lockUntil = nextCount >= 5 ? nowSec + 300 : 0;
      const errResp = NextResponse.json(
        { detail: lockUntil > 0 ? 'Too many invalid OTP attempts. Locked for 5 minutes.' : otpCheck.error },
        { status: lockUntil > 0 ? 429 : 401 }
      );
      errResp.cookies.set(LOCK_COOKIE, signLockoutCookieValue(phoneCheck.clean, nextCount, lockUntil), setCookieOptions(600, isHttpsRequest(request)));
      return errResp;
    }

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
      const dbUser = await upsertVerifiedOtpUser({
        phone_number: phoneCheck.clean,
        full_name: existingCred?.phone === phoneCheck.clean ? existingCred.user.full_name : undefined,
        state: existingCred?.phone === phoneCheck.clean ? existingCred.user.state : 'Gujarat',
        district: existingCred?.phone === phoneCheck.clean ? existingCred.user.district : 'Rajkot',
      });
      if (dbUser) {
        user = {
          id: dbUser.id,
          phone_number: dbUser.phone_number,
          full_name: dbUser.full_name || `Farmer ${dbUser.phone_number.slice(-4)}`,
          state: dbUser.state || 'Gujarat',
          district: dbUser.district || 'Rajkot',
        };
      }
    }

    const token = signJwt(user);
    const response = NextResponse.json({
      access_token: token,
      token_type: 'bearer',
      user,
      saved_to_database: isDatabaseConfigured(),
      message: 'Verified successfully',
    });

    const secure = isHttpsRequest(request);
    setSessionCookie(response, token, secure);
    response.cookies.set(OTP_COOKIE, '', setCookieOptions(0, secure));
    response.cookies.set(LOCK_COOKIE, '', setCookieOptions(0, secure));
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return response;
  } catch {
    return NextResponse.json({ detail: 'OTP verification failed.' }, { status: 400 });
  }
}

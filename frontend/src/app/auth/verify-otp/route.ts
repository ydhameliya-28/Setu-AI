import { NextRequest, NextResponse } from 'next/server';
import {
  parseAuthJsonBody,
  validateIndianPhone,
  consumeOtpNonceIfValid,
  verifyCredentialCookieValue,
  checkPhoneAuthLockout,
  buildLockoutFailureResponse,
  clearDbAuthLockout,
  recordSecurityAuditEvent,
  getClientIpHash,
  mapRecordToSessionUser,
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
    const parsed = await parseAuthJsonBody(request);
    if ('error' in parsed) return parsed.error;
    const { body } = parsed;

    const phoneCheck = validateIndianPhone(body.phone_number);
    if (!phoneCheck.valid) {
      return NextResponse.json({ detail: phoneCheck.error }, { status: 400 });
    }

    const submittedOtp = typeof body.otp_code === 'string' ? body.otp_code.trim() : '';
    if (!/^\d{4}$/.test(submittedOtp)) {
      return NextResponse.json({ detail: 'Please enter a valid 4-digit OTP code.' }, { status: 400 });
    }

    const lock = await checkPhoneAuthLockout(request, phoneCheck.clean, 'Account temporarily locked due to failed attempts. Try again');
    if (lock.lockedResponse) return lock.lockedResponse;

    const secure = isHttpsRequest(request);
    const challengeToken = request.cookies.get(OTP_COOKIE)?.value || (typeof body.otp_token === 'string' ? body.otp_token : undefined);
    const otpCheck = await consumeOtpNonceIfValid(phoneCheck.clean, submittedOtp, challengeToken);
    if (!otpCheck.valid) {
      return await buildLockoutFailureResponse(
        request,
        phoneCheck.clean,
        lock.count,
        lock.nowSec,
        secure,
        otpCheck.error || 'Invalid OTP code.',
        'Too many invalid OTP attempts. Locked for 5 minutes.',
        'otp_verify'
      );
    }

    const existingCred = verifyCredentialCookieValue(request.cookies.get(CRED_COOKIE)?.value);
    const hasMatchingCookie = existingCred && existingCred.phone === phoneCheck.clean;
    let user = hasMatchingCookie
      ? existingCred.user
      : mapRecordToSessionUser({ id: 1, phone_number: phoneCheck.clean });

    if (isDatabaseConfigured()) {
      const dbUser = await upsertVerifiedOtpUser({
        phone_number: phoneCheck.clean,
        full_name: hasMatchingCookie ? existingCred.user.full_name : undefined,
        state: hasMatchingCookie ? existingCred.user.state : 'Gujarat',
        district: hasMatchingCookie ? existingCred.user.district : 'Rajkot',
      });
      if (dbUser) {
        user = mapRecordToSessionUser(dbUser);
      }
    }

    await clearDbAuthLockout(phoneCheck.clean);
    await recordSecurityAuditEvent({
      event_type: 'otp_login',
      phone: phoneCheck.clean,
      ip_hash: getClientIpHash(request),
      status: 'success',
      detail: 'OTP authentication succeeded',
    });

    const token = signJwt(user);
    const response = NextResponse.json({
      access_token: token,
      token_type: 'bearer',
      user,
      saved_to_database: isDatabaseConfigured(),
      message: 'Verified successfully',
    });

    setSessionCookie(response, token, secure);
    response.cookies.set(OTP_COOKIE, '', setCookieOptions(0, secure));
    response.cookies.set(LOCK_COOKIE, '', setCookieOptions(0, secure));
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return response;
  } catch {
    return NextResponse.json({ detail: 'OTP verification failed.' }, { status: 400 });
  }
}

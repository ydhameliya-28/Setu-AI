import { NextRequest, NextResponse } from 'next/server';
import {
  parseAuthJsonBody,
  sanitizeText,
  validateIndianPhone,
  validateGenuineEmail,
  validatePinStrength,
  verifySignedCaptcha,
  verifyAndConsumeSignedCaptcha,
  consumeOtpNonceIfValid,
  clearDbAuthLockout,
  recordSecurityAuditEvent,
  getClientIpHash,
  hashPin,
  signCredentialCookieValue,
  mapRecordToSessionUser,
  signJwt,
  setSessionCookie,
  setCookieOptions,
  isHttpsRequest,
  OTP_COOKIE,
  CRED_COOKIE,
  LOCK_COOKIE,
} from '../../../lib/serverSecurity';
import { isDatabaseConfigured, registerDbUser } from '../../../lib/db';

export async function POST(request: NextRequest) {
  try {
    const parsed = await parseAuthJsonBody(request, 'Automated bot registration blocked.');
    if ('error' in parsed) return parsed.error;
    const { body } = parsed;

    const fullName = sanitizeText(body.full_name, 80);
    if (fullName.length < 2) {
      return NextResponse.json({ detail: 'Please enter a valid farmer full name (at least 2 characters).' }, { status: 400 });
    }

    const phoneCheck = validateIndianPhone(body.phone_number);
    if (!phoneCheck.valid) {
      return NextResponse.json({ detail: phoneCheck.error }, { status: 400 });
    }

    const emailCheck = validateGenuineEmail(body.email);
    if (!emailCheck.valid) {
      return NextResponse.json({ detail: emailCheck.error }, { status: 400 });
    }

    const pinCheck = validatePinStrength(body.password, true);
    if (!pinCheck.valid) {
      return NextResponse.json({ detail: pinCheck.error }, { status: 400 });
    }

    // Validate CAPTCHA first without burning nonce so an OTP typo doesn't invalidate CAPTCHA
    const captchaPrecheck = verifySignedCaptcha(body.captcha_id, body.captcha_solution, false);
    if (!captchaPrecheck.valid) {
      return NextResponse.json({ detail: captchaPrecheck.error }, { status: 400 });
    }

    const submittedOtp = typeof body.otp_code === 'string' ? body.otp_code.trim() : '';
    if (!/^\d{4}$/.test(submittedOtp)) {
      return NextResponse.json({ detail: 'Please enter a valid 4-digit OTP code.' }, { status: 400 });
    }

    const challengeToken = request.cookies.get(OTP_COOKIE)?.value || (typeof body.otp_token === 'string' ? body.otp_token : undefined);
    const otpCheck = await consumeOtpNonceIfValid(phoneCheck.clean, submittedOtp, challengeToken);
    if (!otpCheck.valid) {
      await recordSecurityAuditEvent({
        event_type: 'register_otp_failed',
        phone: phoneCheck.clean,
        ip_hash: getClientIpHash(request),
        status: 'failed',
        detail: otpCheck.error,
      });
      return NextResponse.json({ detail: otpCheck.error }, { status: 401 });
    }

    const captchaCheck = await verifyAndConsumeSignedCaptcha(body.captcha_id, body.captcha_solution);
    if (!captchaCheck.valid) {
      return NextResponse.json({ detail: captchaCheck.error }, { status: 400 });
    }

    const state = sanitizeText(body.state, 50) || 'Gujarat';
    const district = sanitizeText(body.district, 50) || 'Rajkot';
    const pinHash = hashPin(pinCheck.pin);

    let user = mapRecordToSessionUser({
      id: Date.now(),
      phone_number: phoneCheck.clean,
      full_name: fullName,
      email: emailCheck.clean,
      state,
      district,
    });

    if (isDatabaseConfigured()) {
      const dbResult = await registerDbUser({
        phone_number: phoneCheck.clean,
        full_name: fullName,
        email: emailCheck.clean,
        password_hash: pinHash,
        state,
        district,
      });

      if (dbResult.conflict) {
        return NextResponse.json(
          { detail: 'An account with this mobile number is already registered in our database. Please sign in instead.' },
          { status: 409 }
        );
      }

      if (dbResult.user) {
        user = mapRecordToSessionUser(dbResult.user);
      }
    }

    await clearDbAuthLockout(phoneCheck.clean);
    await recordSecurityAuditEvent({
      event_type: 'farmer_register',
      phone: phoneCheck.clean,
      ip_hash: getClientIpHash(request),
      status: 'success',
      detail: `Registered in ${state}/${district}`,
    });

    const token = signJwt(user);
    const response = NextResponse.json({
      access_token: token,
      token_type: 'bearer',
      user,
      saved_to_database: isDatabaseConfigured(),
      message: `Welcome, ${fullName}!`,
    });

    const secure = isHttpsRequest(request);
    setSessionCookie(response, token, secure);
    response.cookies.set(CRED_COOKIE, signCredentialCookieValue(phoneCheck.clean, pinHash, user), setCookieOptions(60 * 60 * 24 * 30, secure));
    response.cookies.set(OTP_COOKIE, '', setCookieOptions(0, secure));
    response.cookies.set(LOCK_COOKIE, '', setCookieOptions(0, secure));
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return response;
  } catch {
    return NextResponse.json({ detail: 'Registration failed. Please verify your inputs and try again.' }, { status: 400 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import {
  isBotTrapTriggered,
  sanitizeText,
  validateIndianPhone,
  validateGenuineEmail,
  validatePinStrength,
  verifySignedCaptcha,
  verifyOtpChallengeToken,
  hashPin,
  signCredentialCookieValue,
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
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ detail: 'Invalid JSON request body.' }, { status: 400 });
    }

    if (isBotTrapTriggered(body.bot_trap)) {
      return NextResponse.json({ detail: 'Automated bot registration blocked.' }, { status: 403 });
    }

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

    const captchaCheck = verifySignedCaptcha(body.captcha_id, body.captcha_solution, true);
    if (!captchaCheck.valid) {
      return NextResponse.json({ detail: captchaCheck.error }, { status: 400 });
    }

    const submittedOtp = typeof body.otp_code === 'string' ? body.otp_code.trim() : '';
    if (!/^\d{4}$/.test(submittedOtp)) {
      return NextResponse.json({ detail: 'Please enter a valid 4-digit OTP code.' }, { status: 400 });
    }

    const challengeToken = request.cookies.get(OTP_COOKIE)?.value || (typeof body.otp_token === 'string' ? body.otp_token : undefined);
    const otpCheck = verifyOtpChallengeToken(phoneCheck.clean, submittedOtp, challengeToken);
    if (!otpCheck.valid) {
      return NextResponse.json({ detail: otpCheck.error }, { status: 401 });
    }

    const state = sanitizeText(body.state, 50) || 'Gujarat';
    const district = sanitizeText(body.district, 50) || 'Rajkot';
    const pinHash = hashPin(pinCheck.pin);

    let user = {
      id: Date.now(),
      phone_number: phoneCheck.clean,
      full_name: fullName,
      email: emailCheck.clean,
      state,
      district,
    };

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
        user = {
          id: dbResult.user.id,
          phone_number: dbResult.user.phone_number,
          full_name: dbResult.user.full_name || fullName,
          email: dbResult.user.email || emailCheck.clean,
          state: dbResult.user.state || state,
          district: dbResult.user.district || district,
        };
      }
    }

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

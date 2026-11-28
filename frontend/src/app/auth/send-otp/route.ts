import { NextRequest, NextResponse } from 'next/server';
import {
  isBotTrapTriggered,
  validateIndianPhone,
  validateGenuineEmail,
  verifySignedCaptcha,
  checkOtpSendVelocity,
  createOtpChallenge,
  verifyLockoutCookieValue,
  setCookieOptions,
  isHttpsRequest,
  OTP_COOKIE,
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

    const emailCheck = validateGenuineEmail(body.email);
    if (!emailCheck.valid) {
      return NextResponse.json({ detail: emailCheck.error }, { status: 400 });
    }

    // If a CAPTCHA challenge was supplied (e.g., registration tab), validate without consuming nonce yet
    if (body.captcha_id || body.captcha_solution) {
      const captchaCheck = verifySignedCaptcha(body.captcha_id, body.captcha_solution, false);
      if (!captchaCheck.valid) {
        return NextResponse.json({ detail: captchaCheck.error }, { status: 400 });
      }
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const cookieLock = verifyLockoutCookieValue(request.cookies.get(LOCK_COOKIE)?.value, phoneCheck.clean);
    if (nowSec < cookieLock.lockUntil) {
      const wait = cookieLock.lockUntil - nowSec;
      return NextResponse.json(
        { detail: `Too many failed verification attempts. Try again in ${wait} seconds.` },
        { status: 429, headers: { 'Retry-After': String(wait) } }
      );
    }

    const velocity = checkOtpSendVelocity(phoneCheck.clean);
    if (!velocity.allowed) {
      return NextResponse.json(
        { detail: velocity.error },
        { status: 429, headers: velocity.retryAfter ? { 'Retry-After': String(velocity.retryAfter) } : undefined }
      );
    }

    const { otp, otpToken, expiresIn } = createOtpChallenge(phoneCheck.clean);

    const response = NextResponse.json({
      success: true,
      phone_number: phoneCheck.clean,
      otp,
      otp_token: otpToken,
      expires_in: expiresIn,
      message: `OTP sent successfully to ${phoneCheck.clean}. (Verification code: ${otp})`,
    });

    response.cookies.set(OTP_COOKIE, otpToken, setCookieOptions(expiresIn, isHttpsRequest(request)));
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    return response;
  } catch {
    return NextResponse.json({ detail: 'Unable to process OTP request.' }, { status: 400 });
  }
}

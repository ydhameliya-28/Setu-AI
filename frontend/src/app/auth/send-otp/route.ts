import { NextRequest, NextResponse } from 'next/server';
import {
  parseAuthJsonBody,
  validateIndianPhone,
  validateGenuineEmail,
  verifySignedCaptcha,
  checkOtpSendVelocity,
  createOtpChallenge,
  checkPhoneAuthLockout,
  recordSecurityAuditEvent,
  getClientIpHash,
  setCookieOptions,
  isHttpsRequest,
  OTP_COOKIE,
} from '../../../lib/serverSecurity';

export async function POST(request: NextRequest) {
  try {
    const parsed = await parseAuthJsonBody(request);
    if ('error' in parsed) return parsed.error;
    const { body } = parsed;

    const phoneCheck = validateIndianPhone(body.phone_number);
    if (!phoneCheck.valid) {
      return NextResponse.json({ detail: phoneCheck.error }, { status: 400 });
    }

    const emailCheck = validateGenuineEmail(body.email);
    if (!emailCheck.valid) {
      return NextResponse.json({ detail: emailCheck.error }, { status: 400 });
    }

    if (body.captcha_id || body.captcha_solution) {
      const captchaCheck = verifySignedCaptcha(body.captcha_id, body.captcha_solution, false);
      if (!captchaCheck.valid) {
        return NextResponse.json({ detail: captchaCheck.error }, { status: 400 });
      }
    }

    const lock = await checkPhoneAuthLockout(request, phoneCheck.clean);
    if (lock.lockedResponse) return lock.lockedResponse;

    const velocity = checkOtpSendVelocity(phoneCheck.clean);
    if (!velocity.allowed) {
      await recordSecurityAuditEvent({
        event_type: 'otp_rate_limited',
        phone: phoneCheck.clean,
        ip_hash: getClientIpHash(request),
        status: 'blocked',
        detail: velocity.error,
      });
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

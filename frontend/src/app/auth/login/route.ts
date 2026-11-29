import { NextRequest, NextResponse } from 'next/server';
import {
  parseAuthJsonBody,
  validateIndianPhone,
  validatePinStrength,
  verifyPinHash,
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
  CRED_COOKIE,
  LOCK_COOKIE,
} from '../../../lib/serverSecurity';
import { isDatabaseConfigured, findUserByPhone, updateLastLogin } from '../../../lib/db';

export async function POST(request: NextRequest) {
  try {
    const parsed = await parseAuthJsonBody(request);
    if ('error' in parsed) return parsed.error;
    const { body } = parsed;

    const phoneCheck = validateIndianPhone(body.phone_number);
    if (!phoneCheck.valid) {
      return NextResponse.json({ detail: phoneCheck.error }, { status: 400 });
    }

    const pinCheck = validatePinStrength(body.password, false);
    if (!pinCheck.valid) {
      return NextResponse.json({ detail: pinCheck.error }, { status: 400 });
    }

    const lock = await checkPhoneAuthLockout(request, phoneCheck.clean, 'Too many failed login attempts. Try again');
    if (lock.lockedResponse) return lock.lockedResponse;

    const secure = isHttpsRequest(request);
    const failWithLockout = (message: string) =>
      buildLockoutFailureResponse(
        request,
        phoneCheck.clean,
        lock.count,
        lock.nowSec,
        secure,
        `${message} ${Math.max(1, 5 - (lock.count + 1))} attempt(s) remaining.`,
        'Too many incorrect PIN attempts. Account locked for 5 minutes.',
        'pin_login'
      );

    const existingCred = verifyCredentialCookieValue(request.cookies.get(CRED_COOKIE)?.value);
    const hasMatchingCookieCred = Boolean(existingCred && existingCred.phone === phoneCheck.clean);
    let user = hasMatchingCookieCred ? existingCred!.user : null;

    if (isDatabaseConfigured()) {
      const dbUser = await findUserByPhone(phoneCheck.clean);
      if (!dbUser) {
        await recordSecurityAuditEvent({
          event_type: 'pin_login',
          phone: phoneCheck.clean,
          ip_hash: getClientIpHash(request),
          status: 'failed',
          detail: 'Unregistered phone login attempt',
        });
        return NextResponse.json(
          { detail: 'No account found with this mobile number. Please register first or sign in with OTP.' },
          { status: 401 }
        );
      }
      if (dbUser.is_active === false) {
        return NextResponse.json({ detail: 'This account is deactivated.' }, { status: 403 });
      }
      if (dbUser.password_hash) {
        if (!verifyPinHash(pinCheck.pin, dbUser.password_hash)) {
          return await failWithLockout('Invalid mobile number or secret PIN.');
        }
      } else if (hasMatchingCookieCred) {
        if (!verifyPinHash(pinCheck.pin, existingCred!.pinHash)) {
          return await failWithLockout('Invalid mobile number or secret PIN.');
        }
      } else {
        return NextResponse.json(
          { detail: 'No Secret PIN is set for this number yet. Please sign in with OTP or register with a PIN.' },
          { status: 401 }
        );
      }

      await updateLastLogin(phoneCheck.clean);
      user = mapRecordToSessionUser(dbUser);
    } else {
      if (!hasMatchingCookieCred) {
        return NextResponse.json(
          { detail: 'No Secret PIN is registered for this device session. Please register first or sign in with OTP.' },
          { status: 401 }
        );
      }
      if (!verifyPinHash(pinCheck.pin, existingCred!.pinHash)) {
        return await failWithLockout('Invalid mobile number or secret PIN.');
      }
    }

    await clearDbAuthLockout(phoneCheck.clean);
    await recordSecurityAuditEvent({
      event_type: 'pin_login',
      phone: phoneCheck.clean,
      ip_hash: getClientIpHash(request),
      status: 'success',
      detail: 'PIN authentication succeeded',
    });

    const token = signJwt(user!);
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

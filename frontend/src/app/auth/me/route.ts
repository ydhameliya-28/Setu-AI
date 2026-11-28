import { NextRequest, NextResponse } from 'next/server';
import { verifyJwt, SESSION_COOKIE } from '../../../lib/serverSecurity';
import { isDatabaseConfigured, findUserByPhone } from '../../../lib/db';

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization') || '';
  const bearerToken = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : null;
  const cookieToken = request.cookies.get(SESSION_COOKIE)?.value;

  const verification = verifyJwt(bearerToken || cookieToken);
  if (!verification.valid || !verification.user) {
    return NextResponse.json(
      { authenticated: false, detail: verification.error || 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  let user = verification.user;
  if (isDatabaseConfigured() && user.phone_number) {
    const dbUser = await findUserByPhone(user.phone_number);
    if (dbUser) {
      user = {
        id: dbUser.id,
        phone_number: dbUser.phone_number,
        full_name: dbUser.full_name || user.full_name,
        state: dbUser.state || user.state,
        district: dbUser.district || user.district,
      };
    }
  }

  return NextResponse.json(
    { authenticated: true, user },
    { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, private' } }
  );
}

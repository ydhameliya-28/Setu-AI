import { NextRequest, NextResponse } from 'next/server';
import { verifyJwt, SESSION_COOKIE } from '../../../lib/serverSecurity';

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

  return NextResponse.json(
    { authenticated: true, user: verification.user },
    { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, private' } }
  );
}

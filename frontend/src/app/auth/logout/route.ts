import { NextRequest, NextResponse } from 'next/server';
import { clearAuthCookies, isHttpsRequest } from '../../../lib/serverSecurity';

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ success: true, message: 'Signed out securely.' });
  clearAuthCookies(response, isHttpsRequest(request));
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  return response;
}

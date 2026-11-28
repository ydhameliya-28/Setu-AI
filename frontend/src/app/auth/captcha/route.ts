import { NextResponse } from 'next/server';
import { createSignedCaptcha } from '../../../lib/serverSecurity';

export const dynamic = 'force-dynamic';

export async function GET() {
  const challenge = createSignedCaptcha();
  return NextResponse.json(challenge, {
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
    },
  });
}

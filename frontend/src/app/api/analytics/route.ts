import { NextResponse } from 'next/server';
import { getRealAnalyticsData } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await getRealAnalyticsData();
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
    },
  });
}

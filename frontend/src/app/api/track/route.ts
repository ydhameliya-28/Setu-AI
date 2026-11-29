import { NextRequest, NextResponse } from 'next/server';
import { isDatabaseConfigured, recordSiteVisit, recordEligibilityLog } from '../../../lib/db';
import { sanitizeText } from '../../../lib/serverSecurity';

const BOT_UA_REGEX = /(bot|crawler|spider|slurp|curl|wget|python-requests|httpx|axios|headless|phantom|selenium|playwright|puppeteer|lighthouse|uptime|nikto|sqlmap|nmap|scan|probe|vercel-screenshot)/i;

export async function POST(request: NextRequest) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ tracked: false, db_connected: false });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ tracked: false, error: 'Invalid payload' }, { status: 400 });
    }
    const ua = request.headers.get('user-agent') || '';
    const isBot = BOT_UA_REGEX.test(ua) || !ua;

    if (body.type === 'evaluation') {
      const saved = await recordEligibilityLog({
        phone_number: typeof body.phone_number === 'string' ? sanitizeText(body.phone_number, 20) : undefined,
        state: sanitizeText(body.state, 80) || 'Gujarat',
        district: sanitizeText(body.district, 80) || undefined,
        land_size: Number(body.land_size) || 0,
        eligible_count: Math.max(0, Math.min(1000, Number(body.eligible_count) || 0)),
      });
      return NextResponse.json({ tracked: saved, db_connected: true });
    }

    const visitorId = sanitizeText(body.visitor_id, 64) || `anon_${Date.now()}`;
    const page = sanitizeText(body.page, 120) || '/';
    const isMobile = /mobile|android|iphone|ipad/i.test(ua);
    const deviceType = isBot ? 'bot' : isMobile ? 'mobile' : 'desktop';
    const country = request.headers.get('x-vercel-ip-country') || undefined;
    const city = request.headers.get('x-vercel-ip-city') || undefined;

    const saved = await recordSiteVisit({
      visitor_id: visitorId,
      page,
      device_type: deviceType,
      is_bot: isBot,
      country,
      city,
      user_agent: ua,
    });

    return NextResponse.json({ tracked: saved, db_connected: true, is_bot: isBot });
  } catch {
    return NextResponse.json({ tracked: false });
  }
}

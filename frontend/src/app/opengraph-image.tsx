import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Setu AI - 990+ Govt Farmer Schemes, i-Khedut Subsidy & Live APMC Mandi Bhav';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #062c22 0%, #064e3b 45%, #0f172a 100%)',
          color: '#ffffff',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '30px',
              fontWeight: 900,
              color: '#052e16',
            }}
          >
            S
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '32px', fontWeight: 900, letterSpacing: '-0.02em' }}>
              Setu AI • સેતુ • सेतु
            </span>
            <span style={{ fontSize: '18px', color: '#6ee7b7', fontWeight: 600 }}>
              National Agritech Welfare Intelligence Platform
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ fontSize: '54px', fontWeight: 900, lineHeight: 1.15 }}>
            Check Eligibility Across 990+ Government Farmer Schemes
          </div>
          <div style={{ fontSize: '24px', color: '#cbd5e1', lineHeight: 1.4 }}>
            48+ Central &amp; 940+ State Schemes • i-Khedut, MahaDBT, RajKisan • Live APMC Mandi Bhav • 100% Free
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '20px', color: '#a7f3d0', fontWeight: 700 }}>
          <span>https://setu-ai-gold.vercel.app</span>
          <span>0% Agent Fee • Direct Official Portal Links</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

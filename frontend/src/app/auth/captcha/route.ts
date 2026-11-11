import { NextResponse } from 'next/server';

export async function GET() {
  const n1 = Math.floor(Math.random() * 8) + 2;
  const n2 = Math.floor(Math.random() * 8) + 1;
  return NextResponse.json({
    captcha_id: `captcha_${Date.now()}`,
    question: `${n1} + ${n2} = ?`,
    expires_in: 180,
    message: "Solve challenge to proceed"
  });
}


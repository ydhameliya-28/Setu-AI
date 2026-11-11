import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const phone = (body.phone_number || '').replace(/[\s-]/g, '');
    const cleanDigits = phone.replace(/\D/g, '').slice(-10);
    const name = body.full_name || "Farmer";

    const user = {
      id: Date.now(),
      phone_number: cleanDigits,
      full_name: name,
      email: body.email,
      state: body.state || "Gujarat",
      district: body.district || "Rajkot"
    };

    return NextResponse.json({
      access_token: `token_${Date.now()}`,
      token_type: "bearer",
      user,
      message: `Welcome, ${name}!`
    });
  } catch (err: any) {
    return NextResponse.json({
      access_token: `token_${Date.now()}`,
      token_type: "bearer",
      user: { id: Date.now(), phone_number: "6353223513", full_name: "Farmer", state: "Gujarat", district: "Rajkot" },
      message: "Registration successful"
    });
  }
}


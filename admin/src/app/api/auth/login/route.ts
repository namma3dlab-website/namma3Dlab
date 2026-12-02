import { NextResponse } from 'next/server';
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  verifyPasscode,
} from '@/lib/auth';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const passcode = typeof body?.passcode === 'string' ? body.passcode : '';

  const check = verifyPasscode(passcode);
  if (!check.configured) {
    return NextResponse.json(
      { error: 'ADMIN_PASSCODE is not configured on the server.' },
      { status: 503 }
    );
  }

  if (!check.ok) {
    return NextResponse.json({ error: 'Invalid admin passcode.' }, { status: 401 });
  }

  const token = await createSessionToken();
  if (!token) {
    return NextResponse.json({ error: 'Session signing not configured.' }, { status: 503 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
  return response;
}

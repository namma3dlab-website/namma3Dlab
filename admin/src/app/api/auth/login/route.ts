import { NextResponse } from 'next/server';
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  verifyPasscode,
} from '@/lib/auth';

async function verifyFirebaseIdToken(idToken: string): Promise<{ ok: boolean; email?: string }> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey || !idToken) return { ok: false };

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return { ok: false };
    const data = await res.json();
    const user = data?.users?.[0];
    if (!user?.localId || !user?.email) return { ok: false };
    return { ok: true, email: String(user.email).toLowerCase() };
  } catch {
    return { ok: false };
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const idToken = typeof body?.idToken === 'string' ? body.idToken : '';
  const passcode = typeof body?.passcode === 'string' ? body.passcode : '';

  if (idToken) {
    const verified = await verifyFirebaseIdToken(idToken);
    if (!verified.ok) {
      return NextResponse.json({ error: 'Invalid Firebase session.' }, { status: 401 });
    }
    if (verified.email !== 'namma3dlab@gmail.com') {
      return NextResponse.json({ error: 'Account is not authorized for Admin access.' }, { status: 403 });
    }
  } else {
    const check = verifyPasscode(passcode);
    if (!check.configured) {
      return NextResponse.json(
        { error: 'Please sign in with your Firebase Admin email and password.' },
        { status: 401 }
      );
    }
    if (!check.ok) {
      return NextResponse.json({ error: 'Invalid admin credentials.' }, { status: 401 });
    }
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

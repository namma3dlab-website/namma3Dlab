import { NextResponse } from 'next/server';
import {
  checkRateLimit,
  getClientIp,
  isValidEmail,
  isValidPhone,
  maskPhone,
  sanitizeText,
} from '@/lib/api-security';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many requests. Please try again shortly.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON request body.' },
        { status: 400 }
      );
    }

    const b = body as Record<string, unknown>;
    const name = sanitizeText(b.name, 120);
    const phone = sanitizeText(b.phone, 25);
    const email = sanitizeText(b.email, 254);
    const material = sanitizeText(b.material, 60) || 'PLA';
    const estimatedPrice = sanitizeText(b.estimatedPrice, 80);
    const rawQty = Number(b.quantity);
    const quantity = Number.isFinite(rawQty) ? Math.min(Math.max(Math.round(rawQty), 1), 10000) : 1;

    if (!name || !phone) {
      return NextResponse.json(
        { success: false, error: 'Name and phone number are required.' },
        { status: 400 }
      );
    }

    if (!isValidPhone(phone)) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid 10–15 digit phone number.' },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    const safePayload = {
      timestamp: new Date().toISOString(),
      name,
      phone,
      email,
      productName: `Instant Quote (${material})`,
      productReference: 'QUOTE-LEAD',
      variants: estimatedPrice ? `Est: ${estimatedPrice}` : material,
      quantity,
      instructions: sanitizeText(b.instructions, 1000) || 'Instant quote estimator lead',
      source: 'Quote Estimator',
      status: 'New',
    };

    // Log only non-PII summary
    console.info('[QUOTE_LEAD_RECEIVED]', {
      timestamp: safePayload.timestamp,
      phoneMasked: maskPhone(phone),
      material,
      quantity,
    });

    const googleScriptUrl = process.env.GOOGLE_SCRIPT_WEBHOOK_URL;
    const googleScriptSecret = process.env.GOOGLE_SCRIPT_SECRET;

    if (googleScriptUrl) {
      try {
        const response = await fetch(googleScriptUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...safePayload,
            ...(googleScriptSecret ? { secret: googleScriptSecret } : {}),
          }),
        });
        const resData = await response.json().catch(() => ({ status: 'forwarded' }));
        return NextResponse.json({ success: true, googleSheets: response.ok, data: resData });
      } catch {
        console.warn('[GOOGLE_APPS_SCRIPT_FORWARD_WARNING] Failed to reach webhook');
        return NextResponse.json({ success: true, googleSheets: false, note: 'Lead captured locally' });
      }
    }

    return NextResponse.json({
      success: true,
      googleSheets: false,
      message: 'Lead received and ready for WhatsApp handshake.',
    });
  } catch (err) {
    console.error('[QUOTE_LEAD_ERROR]', err instanceof Error ? err.name : 'UnknownError');
    return NextResponse.json(
      { success: false, error: 'Unable to process quote lead right now.' },
      { status: 500 }
    );
  }
}

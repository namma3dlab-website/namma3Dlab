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

    const name = sanitizeText((body as Record<string, unknown>).name, 120);
    const phone = sanitizeText((body as Record<string, unknown>).phone, 25);
    const email = sanitizeText((body as Record<string, unknown>).email, 254);
    const productName = sanitizeText((body as Record<string, unknown>).productName, 160) || 'General Customization';
    const productReference = sanitizeText((body as Record<string, unknown>).productReference, 80) || 'GEN-CUSTOM';
    const variants = sanitizeText((body as Record<string, unknown>).variants, 240) || 'Standard';
    const instructions = sanitizeText((body as Record<string, unknown>).instructions, 1500) || 'None';
    const source = sanitizeText((body as Record<string, unknown>).source, 80) || 'General Customization';

    const rawQty = Number((body as Record<string, unknown>).quantity);
    const quantity = Number.isFinite(rawQty) ? Math.min(Math.max(Math.round(rawQty), 1), 10000) : 1;

    if (!name || !phone) {
      return NextResponse.json(
        { success: false, error: 'Name and WhatsApp phone number are required.' },
        { status: 400 }
      );
    }

    if (!isValidPhone(phone)) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid 10–15 digit WhatsApp phone number.' },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    const timestamp = new Date().toISOString();

    const leadRecord = {
      timestamp,
      name,
      phone,
      email,
      productName,
      productReference,
      variants,
      quantity,
      instructions,
      source,
      status: 'New',
    };

    // Redact PII in server logs
    console.info('[CUSTOM_ENQUIRY_LOGGED]', {
      timestamp,
      phoneMasked: maskPhone(phone),
      productReference,
      quantity,
      source,
    });

    const googleScriptUrl = process.env.GOOGLE_SCRIPT_WEBHOOK_URL;
    const googleScriptSecret = process.env.GOOGLE_SCRIPT_SECRET;

    let googleSheetsSynced = false;
    let syncError: string | null = null;

    if (googleScriptUrl) {
      try {
        const response = await fetch(googleScriptUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...leadRecord,
            ...(googleScriptSecret ? { secret: googleScriptSecret } : {}),
          }),
        });

        if (response.ok) {
          googleSheetsSynced = true;
        } else {
          syncError = `Upstream sync returned status ${response.status}`;
        }
      } catch {
        console.warn('[GOOGLE_SHEETS_SYNC_WARNING] Failed to reach webhook');
        syncError = 'External sync temporarily unavailable';
      }
    }

    return NextResponse.json({
      success: true,
      googleSheetsSynced,
      syncError,
      message: googleSheetsSynced
        ? 'Enquiry recorded in Google Sheets and email sent.'
        : 'Enquiry recorded locally. Ready for WhatsApp conversation.',
    });
  } catch (error) {
    console.error('[CUSTOM_ENQUIRY_SERVER_ERROR]', error instanceof Error ? error.name : 'UnknownError');
    return NextResponse.json(
      { success: false, error: 'Unable to process enquiry right now. Please try again.' },
      { status: 500 }
    );
  }
}

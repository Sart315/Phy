import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  checkRateLimit,
  clearRateLimit,
  createSessionToken,
  isAdminConfigured,
  recordFailedAttempt,
  verifyAdminPassword,
} from '@/lib/admin-auth';

function getClientKey(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return 'local-client';
}

export async function POST(req: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: 'Admin access is not configured. Set ADMIN_PASSWORD in environment variables.' },
      { status: 503 }
    );
  }

  const clientKey = getClientKey(req);
  const limit = checkRateLimit(clientKey);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Please wait ${limit.retryAfterSec} seconds.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const password =
    body && typeof body === 'object' && 'password' in body
      ? (body as { password?: unknown }).password
      : undefined;

  if (typeof password !== 'string' || password.length === 0 || password.length > 200) {
    recordFailedAttempt(clientKey);
    return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
  }

  if (!verifyAdminPassword(password)) {
    recordFailedAttempt(clientKey);
    return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
  }

  clearRateLimit(clientKey);
  const token = createSessionToken();
  if (!token) {
    return NextResponse.json({ error: 'Unable to create session.' }, { status: 500 });
  }

  const isHttps =
    req.headers.get('x-forwarded-proto') === 'https' ||
    req.nextUrl.protocol === 'https:';

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    path: '/',
    maxAge: 8 * 60 * 60,
  });
  return res;
}

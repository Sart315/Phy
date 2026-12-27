import crypto from 'node:crypto';

export const ADMIN_COOKIE_NAME = 'netlify_portal_admin_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000; // 60 seconds

interface AttemptRecord {
  count: number;
  resetAt: number;
}

const attemptStore = new Map<string, AttemptRecord>();

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length > 0);
}

function getSigningKey(): Buffer | null {
  const explicitSecret = process.env.ADMIN_SESSION_SECRET;
  if (explicitSecret && explicitSecret.length >= 16) {
    return crypto.createHash('sha256').update(explicitSecret).digest();
  }
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return crypto
    .createHash('sha256')
    .update(`netlify-creator-portal-session:${password}`)
    .digest();
}

export function verifyAdminPassword(candidate: string): boolean {
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured || typeof candidate !== 'string') {
    return false;
  }
  const expectedHash = crypto.createHash('sha256').update(configured).digest();
  const actualHash = crypto.createHash('sha256').update(candidate).digest();
  return crypto.timingSafeEqual(expectedHash, actualHash);
}

export function createSessionToken(): string | null {
  const key = getSigningKey();
  if (!key) return null;
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + SESSION_TTL_MS, v: 1 }),
    'utf8'
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', key)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const key = getSigningKey();
  if (!key) return false;

  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return false;

  const expectedSig = crypto
    .createHmac('sha256', key)
    .update(payload)
    .digest('base64url');

  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  const providedBuf = Buffer.from(providedSig, 'utf8');
  if (expectedBuf.length !== providedBuf.length) return false;
  if (!crypto.timingSafeEqual(expectedBuf, providedBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: unknown;
    };
    return typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const record = attemptStore.get(clientKey);
  if (!record || record.resetAt <= now) {
    if (record) attemptStore.delete(clientKey);
    return { allowed: true, retryAfterSec: 0 };
  }
  if (record.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedAttempt(clientKey: string): void {
  const now = Date.now();
  const record = attemptStore.get(clientKey);
  if (!record || record.resetAt <= now) {
    attemptStore.set(clientKey, { count: 1, resetAt: now + LOCKOUT_MS });
    return;
  }
  record.count += 1;
  if (record.count >= MAX_ATTEMPTS) {
    record.resetAt = now + LOCKOUT_MS;
  }
}

export function clearRateLimit(clientKey: string): void {
  attemptStore.delete(clientKey);
}

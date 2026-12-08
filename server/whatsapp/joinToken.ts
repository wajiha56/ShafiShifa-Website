import crypto from 'node:crypto';
import {
  isProviderCategory,
  type ProviderCategory,
} from '../../src/shared/providerOnboardingFields.ts';

export const MIN_ONBOARDING_SECRET_LENGTH = 32;
export const JOIN_TOKEN_TTL_HOURS = 23;
const JOIN_TOKEN_TTL_SECONDS = JOIN_TOKEN_TTL_HOURS * 60 * 60;
const BASE64URL_RE = /^[A-Za-z0-9_-]+$/;
const PK_PHONE_RE = /^92[0-9]{10}$/;

interface TokenPayloadV1 {
  v: 1;
  p: string;
  c: ProviderCategory;
  n: string;
  e: number;
}

export function assertValidOnboardingSecret(secret: string): void {
  if (typeof secret !== 'string' || secret.length < MIN_ONBOARDING_SECRET_LENGTH) {
    throw new Error(
      `ONBOARDING_LINK_SECRET must be at least ${MIN_ONBOARDING_SECRET_LENGTH} characters.`
    );
  }
}

export function mintJoinToken(p: {
  phone: string;
  category: ProviderCategory;
  now: Date;
  secret: string;
}): { token: string; nonceHash: string; expiresAt: Date } {
  assertValidOnboardingSecret(p.secret);

  const nonce = crypto.randomBytes(16).toString('base64url');
  const nonceHash = crypto.createHash('sha256').update(nonce, 'utf8').digest('hex');
  const expSec = Math.floor(p.now.getTime() / 1000) + JOIN_TOKEN_TTL_SECONDS;
  const expiresAt = new Date(expSec * 1000);

  const payload: TokenPayloadV1 = {
    v: 1,
    p: p.phone,
    c: p.category,
    n: nonce,
    e: expSec,
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', p.secret)
    .update(payloadB64, 'utf8')
    .digest('base64url');

  return {
    token: `${payloadB64}.${sigB64}`,
    nonceHash,
    expiresAt,
  };
}

export function readJoinToken(
  token: string,
  secret: string,
  now: Date
):
  | {
      ok: true;
      phone: string;
      category: ProviderCategory;
      nonceHash: string;
      expiresAt: Date;
    }
  | { ok: false; reason: 'malformed' | 'bad_signature' | 'expired' } {
  assertValidOnboardingSecret(secret);

  if (typeof token !== 'string' || token.length === 0) {
    return { ok: false, reason: 'malformed' };
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return { ok: false, reason: 'malformed' };
  }

  const [payloadB64, sigB64] = parts;
  if (
    !payloadB64 ||
    !sigB64 ||
    !BASE64URL_RE.test(payloadB64) ||
    !BASE64URL_RE.test(sigB64)
  ) {
    return { ok: false, reason: 'malformed' };
  }

  const expectedSigB64 = crypto
    .createHmac('sha256', secret)
    .update(payloadB64, 'utf8')
    .digest('base64url');

  const expectedBuf = Buffer.from(expectedSigB64, 'utf8');
  const providedBuf = Buffer.from(sigB64, 'utf8');

  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return { ok: false, reason: 'bad_signature' };
  }

  let parsed: unknown;
  try {
    const jsonText = Buffer.from(payloadB64, 'base64url').toString('utf8');
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, reason: 'malformed' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, reason: 'malformed' };
  }

  const record = parsed as Record<string, unknown>;
  if (
    record.v !== 1 ||
    typeof record.p !== 'string' ||
    !PK_PHONE_RE.test(record.p) ||
    !isProviderCategory(record.c) ||
    typeof record.n !== 'string' ||
    record.n.length === 0 ||
    typeof record.e !== 'number' ||
    !Number.isInteger(record.e) ||
    record.e <= 0
  ) {
    return { ok: false, reason: 'malformed' };
  }

  const nowSec = Math.floor(now.getTime() / 1000);
  if (nowSec > record.e) {
    return { ok: false, reason: 'expired' };
  }

  const nonceHash = crypto.createHash('sha256').update(record.n, 'utf8').digest('hex');

  return {
    ok: true,
    phone: record.p,
    category: record.c,
    nonceHash,
    expiresAt: new Date(record.e * 1000),
  };
}

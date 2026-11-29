import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { Express } from 'express';
import {
  HONEYBEE_PROTOCOL,
  HONEYBEE_ISSUER,
  LOCKED_FEATURES,
  signingPayload,
  type LaunchManifest,
  type ProfileCertificate,
  type HoneybeeStatus,
} from '../src/honeybee/protocol.ts';

/**
 * Honeybee Lock: server side. Verifies Ed25519 signatures from Honeybee Code Studio.
 * Public key source (first found wins):
 *   1. env HONEYBEE_PUBLIC_KEY  (PEM text, or base64 of the PEM)
 *   2. honeybee/honeybee-public-key.pem in the repo
 * No key, no manifest, bad signature, expired → LOCKED.
 */

// Folder holding the signed documents. Override with HONEYBEE_DIR (e.g. a mounted secret volume).
const honeybeeDir = () => process.env.HONEYBEE_DIR || path.join(process.cwd(), 'honeybee');
const CACHE_MS = 60_000;

let cache: { at: number; status: HoneybeeStatus; certs: ProfileCertificate[] } | null = null;

function loadPublicKey(): crypto.KeyObject | null {
  try {
    let pem = process.env.HONEYBEE_PUBLIC_KEY?.trim() || '';
    if (pem && !pem.includes('BEGIN')) pem = Buffer.from(pem, 'base64').toString('utf8');
    if (!pem) {
      const file = path.join(honeybeeDir(), 'honeybee-public-key.pem');
      if (fs.existsSync(file)) pem = fs.readFileSync(file, 'utf8');
    }
    if (!pem) return null;
    const key = crypto.createPublicKey(pem);
    return key.asymmetricKeyType === 'ed25519' ? key : null;
  } catch {
    return null;
  }
}

function verifyDoc(doc: { signature?: { alg: string; value: string } }, key: crypto.KeyObject): boolean {
  try {
    if (!doc.signature || doc.signature.alg !== 'Ed25519') return false;
    return crypto.verify(null, Buffer.from(signingPayload(doc), 'utf8'), key, Buffer.from(doc.signature.value, 'base64'));
  } catch {
    return false;
  }
}

function inDate(issuedAt: string, expiresAt: string, now: number): boolean {
  const a = Date.parse(issuedAt);
  const b = Date.parse(expiresAt);
  return Number.isFinite(a) && Number.isFinite(b) && a <= now + 5 * 60_000 && now < b;
}

function readJson<T>(file: string): T | null {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')) as T;
  } catch {
    return null;
  }
}

function locked(reason: string, keyConfigured: boolean, now: number): HoneybeeStatus {
  return {
    protocol: HONEYBEE_PROTOCOL,
    mode: 'locked',
    features: LOCKED_FEATURES,
    keyConfigured,
    manifestValid: false,
    reason,
    issuedAt: null,
    expiresAt: null,
    certifiedCount: 0,
    checkedAt: new Date(now).toISOString(),
  };
}

export function evaluateHoneybeeLock(now = Date.now()): { status: HoneybeeStatus; certs: ProfileCertificate[] } {
  const key = loadPublicKey();
  if (!key) return { status: locked('No Honeybee public key configured yet (pre-launch).', false, now), certs: [] };

  const manifest = readJson<LaunchManifest>(path.join(honeybeeDir(), 'launch-manifest.json'));
  if (!manifest) return { status: locked('No signed launch manifest from Honeybee yet.', true, now), certs: [] };
  if (manifest.protocol !== HONEYBEE_PROTOCOL || manifest.issuer !== HONEYBEE_ISSUER || manifest.site !== 'shafishifa.com')
    return { status: locked('Launch manifest has the wrong protocol, issuer or site.', true, now), certs: [] };
  if (!verifyDoc(manifest, key))
    return { status: locked('Launch manifest signature is invalid (file edited without Honeybee key).', true, now), certs: [] };
  if (!inDate(manifest.issuedAt, manifest.expiresAt, now))
    return { status: locked('Launch manifest is expired or not yet valid.', true, now), certs: [] };

  const revoked = new Set(manifest.revokedProfileIds || []);
  const certs: ProfileCertificate[] = [];
  const certDir = path.join(honeybeeDir(), 'certificates');
  if (manifest.features.doctorProfiles && fs.existsSync(certDir)) {
    for (const f of fs.readdirSync(certDir)) {
      if (!f.endsWith('.json')) continue;
      const c = readJson<ProfileCertificate>(path.join(certDir, f));
      if (!c || c.protocol !== HONEYBEE_PROTOCOL || c.issuer !== HONEYBEE_ISSUER || c.type !== 'doctor-profile') continue;
      if (revoked.has(c.profileId) || !inDate(c.issuedAt, c.expiresAt, now) || !verifyDoc(c, key)) continue;
      certs.push(c);
    }
  }

  return {
    status: {
      protocol: HONEYBEE_PROTOCOL,
      mode: manifest.mode,
      features: manifest.features,
      keyConfigured: true,
      manifestValid: true,
      reason: `Signed by Honeybee Code Studio (${manifest.signature?.keyId ?? 'key'}).`,
      issuedAt: manifest.issuedAt,
      expiresAt: manifest.expiresAt,
      certifiedCount: certs.length,
      checkedAt: new Date(now).toISOString(),
    },
    certs,
  };
}

function current() {
  const now = Date.now();
  if (!cache || now - cache.at > CACHE_MS) cache = { at: now, ...evaluateHoneybeeLock(now) };
  return cache;
}

export function registerHoneybeeRoutes(app: Express) {
  app.get('/api/honeybee/status', (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json(current().status);
  });

  app.get('/api/honeybee/profiles', (_req, res) => {
    const { status, certs } = current();
    res.set('Cache-Control', 'no-store');
    if (!status.features.doctorProfiles) return res.json({ mode: status.mode, profiles: [] });
    res.json({
      mode: status.mode,
      profiles: certs.map((c) => ({
        profileId: c.profileId,
        departmentSlug: c.departmentSlug,
        pmdcVerifiedAt: c.pmdcVerifiedAt,
        expiresAt: c.expiresAt,
        ...c.profile,
        photoUrl: c.profile.photoConsent ? c.profile.photoUrl : undefined,
      })),
    });
  });
}

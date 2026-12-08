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
  type RevocationNotice,
  type HoneybeeStatus,
} from '../src/honeybee/protocol.ts';

/**
 * Honeybee Lock: server side. Verifies Ed25519 signatures from Honeybee Code Studio.
 *
 * Two ways documents arrive (both carry Honeybee's signature, both are re-checked on every read):
 *   1. Repo files in honeybee/ (launch-manifest.json, certificates/*.json): audit trail, GitHub-locked
 *   2. LIVE push from Honeybee's review console: POST /api/honeybee/{certificates,revocations,manifest}
 *      stored in a LiveStore (Firestore in production). Instant: website + Play Store app (TWA)
 *      + App Store app all read /api/honeybee/*, so one approval appears in all three at once.
 *
 * Public key: env HONEYBEE_PUBLIC_KEY (PEM or base64 PEM), else honeybee/honeybee-public-key.pem.
 * No key, no valid manifest, bad signature, expired → LOCKED.
 */

type AnyDoc = LaunchManifest | ProfileCertificate | RevocationNotice;

export interface LiveStore {
  list(): Promise<AnyDoc[]>;
  put(id: string, doc: AnyDoc): Promise<void>;
}

/** In-memory store (tests / when Firestore is unavailable). */
export function memoryHoneybeeStore(): LiveStore {
  const m = new Map<string, AnyDoc>();
  return { list: async () => [...m.values()], put: async (id, doc) => void m.set(id, doc) };
}

/** Firestore store: collection honeybee_documents. Documents are stored exactly as signed. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function firestoreHoneybeeStore(db: any): LiveStore {
  const col = () => db.collection('honeybee_documents');
  return {
    list: async () => (await col().get()).docs.map((d: any) => JSON.parse((d.data() as { json: string }).json)),
    // stored as a JSON string so Firestore cannot reorder or retype fields (signature stays valid)
    put: async (id, doc) => void (await col().doc(id).set({ json: JSON.stringify(doc), receivedAt: new Date().toISOString() })),
  };
}

const honeybeeDir = () => process.env.HONEYBEE_DIR || path.join(process.cwd(), 'honeybee');
const CACHE_MS = 60_000;
const PROFILE_ID = /^[A-Za-z0-9_-]{1,64}$/;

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
    if (!doc?.signature || doc.signature.alg !== 'Ed25519') return false;
    return crypto.verify(null, Buffer.from(signingPayload(doc), 'utf8'), key, Buffer.from(doc.signature.value, 'base64'));
  } catch {
    return false;
  }
}

const ours = (d: any) => d && d.protocol === HONEYBEE_PROTOCOL && d.issuer === HONEYBEE_ISSUER;
const isManifest = (d: any): d is LaunchManifest => ours(d) && d.site === 'shafishifa.com' && typeof d.mode === 'string' && !d.type;
const isCert = (d: any): d is ProfileCertificate => ours(d) && d.type === 'doctor-profile' && PROFILE_ID.test(d.profileId);
const isRevocation = (d: any): d is RevocationNotice => ours(d) && d.type === 'revocation' && PROFILE_ID.test(d.profileId);

function inDate(issuedAt: string, expiresAt: string, now: number): boolean {
  const a = Date.parse(issuedAt);
  const b = Date.parse(expiresAt);
  return Number.isFinite(a) && Number.isFinite(b) && a <= now + 5 * 60_000 && now < b;
}

function readJson(file: string): any {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function repoDocs(): { doc: AnyDoc; source: 'repo' }[] {
  const out: { doc: AnyDoc; source: 'repo' }[] = [];
  const m = readJson(path.join(honeybeeDir(), 'launch-manifest.json'));
  if (m) out.push({ doc: m, source: 'repo' });
  const certDir = path.join(honeybeeDir(), 'certificates');
  if (fs.existsSync(certDir)) {
    for (const f of fs.readdirSync(certDir)) if (f.endsWith('.json')) {
      const c = readJson(path.join(certDir, f));
      if (c) out.push({ doc: c, source: 'repo' });
    }
  }
  return out;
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

export function evaluateHoneybeeLock(
  now = Date.now(),
  liveDocs: AnyDoc[] = []
): { status: HoneybeeStatus; certs: ProfileCertificate[] } {
  const key = loadPublicKey();
  if (!key) return { status: locked('No Honeybee public key configured yet (pre-launch).', false, now), certs: [] };

  const all = [...repoDocs(), ...liveDocs.map((doc) => ({ doc, source: 'live' as const }))];
  const valid = all.filter(({ doc }) => verifyDoc(doc as any, key));

  // Newest valid, in-date manifest wins (repo or live).
  const manifests = valid
    .filter(({ doc }) => isManifest(doc) && inDate(doc.issuedAt, doc.expiresAt, now))
    .sort((a, b) => Date.parse((b.doc as LaunchManifest).issuedAt) - Date.parse((a.doc as LaunchManifest).issuedAt));
  if (!manifests.length) {
    const anyManifest = all.some(({ doc }) => isManifest(doc));
    return {
      status: locked(
        anyManifest ? 'Launch manifest is unsigned, edited, expired or not yet valid.' : 'No signed launch manifest from Honeybee yet.',
        true,
        now
      ),
      certs: [],
    };
  }
  const { doc: manifestDoc, source } = manifests[0];
  const manifest = manifestDoc as LaunchManifest;

  // Newest certificate per doctor; a revocation newer than (or equal to) it removes the doctor.
  const latestCert = new Map<string, ProfileCertificate>();
  const latestRevocation = new Map<string, number>();
  for (const { doc } of valid) {
    if (isCert(doc) && inDate(doc.issuedAt, doc.expiresAt, now)) {
      const prev = latestCert.get(doc.profileId);
      if (!prev || Date.parse(doc.issuedAt) > Date.parse(prev.issuedAt)) latestCert.set(doc.profileId, doc);
    } else if (isRevocation(doc)) {
      const t = Date.parse(doc.issuedAt);
      if (Number.isFinite(t)) latestRevocation.set(doc.profileId, Math.max(t, latestRevocation.get(doc.profileId) ?? -Infinity));
    }
  }
  const revokedByManifest = new Set(manifest.revokedProfileIds || []);
  const certs = manifest.features.doctorProfiles
    ? [...latestCert.values()].filter(
        (c) => !revokedByManifest.has(c.profileId) && !((latestRevocation.get(c.profileId) ?? -Infinity) >= Date.parse(c.issuedAt))
      )
    : [];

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
      source,
    },
    certs,
  };
}

export function registerHoneybeeRoutes(app: Express, store: LiveStore = memoryHoneybeeStore()) {
  let cache: { at: number; status: HoneybeeStatus; certs: ProfileCertificate[] } | null = null;

  const current = async () => {
    const now = Date.now();
    if (!cache || now - cache.at > CACHE_MS) {
      let live: AnyDoc[] = [];
      try {
        live = await store.list();
      } catch (err) {
        console.error('[honeybee] live store unavailable, using repo documents only', err);
      }
      cache = { at: now, ...evaluateHoneybeeLock(now, live) };
    }
    return cache;
  };

  app.get('/api/honeybee/status', async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json((await current()).status);
  });

  app.get('/api/honeybee/profiles', async (_req, res) => {
    const { status, certs } = await current();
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
        licenceCheckedAt: c.licenceCheckedAt ?? null,
        licenceCheckedRegister: c.licenceCheckedRegister ?? null,
        photoUrl: c.profile.photoConsent ? c.profile.photoUrl : undefined,
      })),
    });
  });

  // ---- LIVE intake from Honeybee Code Studio. The signature IS the authentication. ----
  const intake =
    (kind: 'certificate' | 'revocation' | 'manifest') =>
    async (req: any, res: any) => {
      const key = loadPublicKey();
      if (!key) return res.status(503).json({ ok: false, error: 'No Honeybee public key configured on Shafi Shifa.' });
      const doc = req.body;
      const shapeOk = kind === 'certificate' ? isCert(doc) : kind === 'revocation' ? isRevocation(doc) : isManifest(doc);
      if (!shapeOk) return res.status(400).json({ ok: false, error: `Not a valid Honeybee ${kind} document.` });
      if (!verifyDoc(doc, key)) return res.status(401).json({ ok: false, error: 'Signature check failed.' });
      if (kind !== 'revocation' && !inDate(doc.issuedAt, doc.expiresAt, Date.now()))
        return res.status(400).json({ ok: false, error: 'Document is expired or not yet valid.' });

      const id =
        kind === 'manifest'
          ? `manifest_${Date.parse(doc.issuedAt)}`
          : `${kind === 'certificate' ? 'cert' : 'rev'}_${doc.profileId}_${Date.parse(doc.issuedAt)}`;
      try {
        await store.put(id, doc);
      } catch (err) {
        console.error('[honeybee] could not store document', err);
        return res.status(500).json({ ok: false, error: 'Could not store the document.' });
      }
      cache = null; // visible on the next request: website, Play Store app and App Store app
      const { status, certs } = await current();
      res.json({
        ok: true,
        stored: id,
        mode: status.mode,
        live: kind === 'certificate' ? certs.some((c) => c.profileId === doc.profileId) : undefined,
        certifiedCount: status.certifiedCount,
      });
    };

  app.post('/api/honeybee/certificates', intake('certificate'));
  app.post('/api/honeybee/revocations', intake('revocation'));
  app.post('/api/honeybee/manifest', intake('manifest'));
}

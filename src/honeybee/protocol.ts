/**
 * Honeybee Lock protocol v1: shared by server/honeybeeLock.ts, the browser and tools/honeybee-lock/*.
 *
 * Shafi Shifa never decides on its own to go live or to show a doctor as verified.
 * Honeybee Code Studio signs two kinds of documents with its Ed25519 private key:
 *   1. honeybee/launch-manifest.json      : launch mode + feature switches + revocations
 *   2. honeybee/certificates/<id>.json    : one per credentialed doctor profile ("profile landing")
 * Shafi Shifa only holds the PUBLIC key, so it can check signatures but can never forge them.
 * Anything missing, unsigned, expired or tampered with → LOCKED (fail closed).
 */

export const HONEYBEE_PROTOCOL = 'honeybee-lock/1';
export const HONEYBEE_ISSUER = 'honeybee-code-studio';

export type LaunchMode = 'locked' | 'soft-launch' | 'live';

export interface HoneybeeSignature {
  alg: 'Ed25519';
  keyId: string;
  value: string; // base64 signature over canonicalJson(document without "signature")
}

export interface LaunchManifest {
  protocol: typeof HONEYBEE_PROTOCOL;
  issuer: typeof HONEYBEE_ISSUER;
  site: 'shafishifa.com';
  mode: LaunchMode;
  features: {
    doctorProfiles: boolean; // show Honeybee-certified doctors in the roster
    booking: boolean;        // allow booking of certified doctors
    sampleProfiles: boolean; // keep showing sample (demo) doctors, clearly labelled
  };
  revokedProfileIds: string[];
  issuedAt: string;  // ISO
  expiresAt: string; // ISO; after this the site falls back to LOCKED
  signature?: HoneybeeSignature;
}

export interface ProfileCertificate {
  protocol: typeof HONEYBEE_PROTOCOL;
  issuer: typeof HONEYBEE_ISSUER;
  type: 'doctor-profile';
  profileId: string;
  departmentSlug: string;
  profile: {
    name: string;
    gender: 'male' | 'female';
    pmdcNumber: string;
    qualifications: string;
    hospital: string;
    zone: string;
    feePkr: number | null;
    timings: string;
    experienceYears: number | null;
    photoUrl?: string;      // only with photo consent
    photoConsent: boolean;
  };
  pmdcVerifiedAt: string;
  /** Both set only when Shafi Shifa checked the licence on the official register. */
  licenceCheckedAt?: string;
  licenceCheckedRegister?: string;
  issuedAt: string;
  expiresAt: string;
  signature?: HoneybeeSignature;
}

/** Signed revocation: removes a doctor everywhere at once (a newer certificate re-enables them). */
export interface RevocationNotice {
  protocol: typeof HONEYBEE_PROTOCOL;
  issuer: typeof HONEYBEE_ISSUER;
  type: 'revocation';
  profileId: string;
  reason?: string;
  issuedAt: string;
  signature?: HoneybeeSignature;
}

/** Public status that the server returns to the browser. */
export interface HoneybeeStatus {
  protocol: typeof HONEYBEE_PROTOCOL;
  mode: LaunchMode;
  features: LaunchManifest['features'];
  keyConfigured: boolean;
  manifestValid: boolean;
  reason: string;          // why it is in this mode (human readable)
  issuedAt: string | null;
  expiresAt: string | null;
  certifiedCount: number;
  checkedAt: string;
  source?: 'repo' | 'live';   // where the active launch manifest came from
}

export const LOCKED_FEATURES: LaunchManifest['features'] = {
  doctorProfiles: false,
  booking: false,
  sampleProfiles: true,
};

/** Deterministic JSON: object keys sorted at every level, no whitespace. Signatures cover this exact string. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  const obj = value as Record<string, unknown>;
  return (
    '{' +
    Object.keys(obj)
      .filter((k) => obj[k] !== undefined)
      .sort()
      .map((k) => JSON.stringify(k) + ':' + canonicalJson(obj[k]))
      .join(',') +
    '}'
  );
}

export function signingPayload(doc: { signature?: unknown }): string {
  const { signature: _ignored, ...rest } = doc as Record<string, unknown>;
  return canonicalJson(rest);
}

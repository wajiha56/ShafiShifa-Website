# AI STUDIO CHANGE PACK PACK-04 — Honeybee Lock: signed launch gate + doctor profile landing via Honeybee Code Studio

Manifest seal: **c51bb0ec2af9** · Base commit: `e1b12b6` · Files: 12

## YOUR JOB (read fully before acting)
You are an APPLIER, not a designer. All code is final and already written below.
1. Write every file in the FILES section, in order, exactly as given. Copy character for character.
   - `MODE: FULL`: replace the whole file with the block (create the file and folders if missing).
   - `MODE: PATCH`: in the existing file, find each SEARCH text (it occurs exactly once) and replace it with the REPLACE text. Change nothing else.
   - `MODE: DELETE`: delete the file.
2. Do NOT reformat, re-indent, rename, translate, "improve", add comments, add imports, or touch any file that is not listed.
3. Do NOT install packages. Do NOT run fixes for warnings that are unrelated to these files.
4. If a SEARCH text is not found, or a file cannot be written: STOP on that file, leave it unchanged, and say so in your report. Do not improvise a substitute.
5. Your final message must follow the REPORT CONTRACT at the end. You cannot compute hashes, so never claim the pack is "verified", "tested" or "working". The verifier page decides that.

## NET CHANGES (computed by git, for reference: do not type these diffs anywhere)

| # | File | Action | Mode | +/− |
|---|---|---|---|---|
| 1 | src/dev/packs/PACK-04.json | create | FULL | manifest |
| 2 | .github/workflows/honeybee-lock.yml | create | FULL | +21/−0 |
| 3 | honeybee/README.md | create | FULL | +12/−0 |
| 4 | server.ts | modify | PATCH | +4/−0 |
| 5 | server/honeybeeLock.ts | create | FULL | +154/−0 |
| 6 | src/App.tsx | modify | PATCH | +50/−2 |
| 7 | src/components/HoneybeeLaunchBanner.tsx | create | FULL | +53/−0 |
| 8 | src/components/TopVerifiedSpecialistsRadialHub.tsx | modify | PATCH | +54/−15 |
| 9 | src/dev/PackVerifier.tsx | modify | PATCH | +1/−0 |
| 10 | src/honeybee/protocol.ts | create | FULL | +103/−0 |
| 11 | src/honeybee/useHoneybee.ts | create | FULL | +84/−0 |
| 12 | docs/aistudio-packs/PACK-04.md | create | FULL | changelog |

## FILES

### FILE 1/12 — `src/dev/packs/PACK-04.json` — MODE: FULL

```json
{
  "packId": "PACK-04",
  "title": "Honeybee Lock: signed launch gate + doctor profile landing via Honeybee Code Studio",
  "baseCommit": "e1b12b6",
  "targetCommit": "a50b6a6",
  "createdAt": "2026-11-29T21:26:04+00:00",
  "files": [
    {"path":".github/workflows/honeybee-lock.yml","action":"create","baseSha256":null,"targetSha256":"c9c8165f7c9599126cf42441c54d9a5cbf6832bc5fd11991e92900326ddf9a12","targetLines":21,"chunkHashes":["08d0641dc9"]},
    {"path":"honeybee/README.md","action":"create","baseSha256":null,"targetSha256":"1ab7953d8ae13dbf92ce9529508e398896c94f8afb72369ca178a03ed3e0b5c5","targetLines":12,"chunkHashes":["a75d8face2"]},
    {"path":"server.ts","action":"modify","baseSha256":"7f551c4862a3368fa2c62c43e6ac432bd76601bf951dec5c6fa7c1dae47ce274","targetSha256":"5bbc61b12edd6b093e6045dd2b538283fd9b8b54fe1d29ffd783f852893ac66b","targetLines":2733,"chunkHashes":["6bb01b6cde","664a09d14f","b6e41733fe","38d8476253","595bdcf994","659578a56a","5dd3bac948","3a46f04271","7d97d713b4","693703e5be","0b87c0ca59","6e8955505e","4df2fc6a4f","6cc85f6899","07ac9374d8","9c77ae3f2f","f892ffadb5","5924b385de","dd45e31b56","1162da924a","af990e9304","a60a324776","ff43cf1b6c","8696a3b424","c1d49ed106","b741c55008","dc5efc777f","37fc424557","6d97263e49","e90646ff98","85c52eef0d","e34edcd477","c8214903db","d7b431a5c2","856e75998b","313c72ebbb","f1e07c1226","a207346662","4b3dab4c05","30b2a98a18","be22747248","170767575f","b22647b792","22846eb299","50e98762a7","888811247a","d2510074fd","72ee4a497c","f581caab17","62cca101f6","123ecd3c3b","8d84a09b00","c3cedb335b","0324eb60d1","05157d76c7","0f12cdda37","13012e8034","3d8098c3ff","674435e991","335360d1e8","7b849fce78","44c9d302cc","4496e9f83e","60324e193f","410f40b224","cd84e04ca9","b9e56bc187","47d575daed","0b501105ca","f48c977ebe","16b49f639c","de2b8120a9","69b877fdff","83b17ef504","c80fb5ac58","2086567c90","6182d02e81","3382320870","99a044ed94","933b60f9ef","c1026cd725","4474e4696d","02eddddd24","fd05e12191","6de291952b","72e1bbd6fd","49e12924ed","9017edd5f5","083855c3e0","8e43e8aca3","67ed02a90a","4105d1a44b","e2d38d06a3","e34d62ed06","c840069142","17d30d7636","939c5b450c","9c8601a518","740c0d4c61","deb2cff206","84ef92e240","7234a7bbd8","2d656c62b6","0fffab1242","7007a3f3f6","f3e68ad4a0","75be41b924","b758bffc22","0d8d2760e2","94e148ae69"]},
    {"path":"server/honeybeeLock.ts","action":"create","baseSha256":null,"targetSha256":"6c669c1b95d73ba4cbc86173a460fd7d27e01b666ecc435df9dd87dc5921cde1","targetLines":154,"chunkHashes":["63329d08e4","bf764cbd93","bcd65fb9c9","3b7a3cf6ba","4354e5156c","b86089fbc1","7534f25faa"]},
    {"path":"src/App.tsx","action":"modify","baseSha256":"2a705c8f316d11f74fdf9aa41cdb3323627577d5f967e220c2a080857703418e","targetSha256":"942560314b6f8ce94095f3809e3c866bcb242e44750958a4ff7d98de6267bb85","targetLines":352,"chunkHashes":["a9e6133d51","18ccf3ad50","c52eecf94d","2c23783bc8","d9a1d3935a","216e2db01c","7a50571cde","68d76d4434","62c75142c2","051b731d3d","f37e99f30b","db209693e9","63abbb7418","093f231cc9","3c6b4f2110"]},
    {"path":"src/components/HoneybeeLaunchBanner.tsx","action":"create","baseSha256":null,"targetSha256":"28a02c9292758196e56045f278d874804aa02b113013cc9587e4e02d76adc7b1","targetLines":53,"chunkHashes":["39a8b81108","d14ecbc3c5","5fec358dd4"]},
    {"path":"src/components/TopVerifiedSpecialistsRadialHub.tsx","action":"modify","baseSha256":"61481ad4030f825c37026d13432ea63a7f4aa42d7b1ab5a8c8831ed7b26d7e9c","targetSha256":"d10e2c6e300e87245f6e88f21625e3bd2ce4a90fa5479c85363a098cb76387d0","targetLines":373,"chunkHashes":["670db562f3","1ecf611fd6","d204eb3933","fc82c4af25","e336d7833d","cf925f5f5a","ee1f15b4be","e3cbcd0c51","65295a54f2","ae9f7d1748","8381f81eca","3e9a0256ca","2737705e4b","52e32216c2","cd167cc0a2"]},
    {"path":"src/dev/PackVerifier.tsx","action":"modify","baseSha256":"bdf508aa42c383938a18d814d095a46798b37516ed6ba03d91bef9d0a41454d0","targetSha256":"322c4501fa851a4683a781f73d8645d81668b11f782d086ba589958df192791c","targetLines":213,"chunkHashes":["4c66af64bc","631ed94453","02032c541d","f8eb519424","5be598427b","d8e56c2899","8c12cff3f3","049a51a4db","047a3649f7"]},
    {"path":"src/honeybee/protocol.ts","action":"create","baseSha256":null,"targetSha256":"7f4c52d490a946a767f0ba075b54dca57f78c9d7bf92f473e2eb28c934d8cd3d","targetLines":103,"chunkHashes":["c36fc22786","127f2ad227","3485d6c1b0","6ec2c6ec3b","c2faec4b66"]},
    {"path":"src/honeybee/useHoneybee.ts","action":"create","baseSha256":null,"targetSha256":"28c1a948cc85161084f41af522f0d121324b32f259d9ab600647d2cda22ddd16","targetLines":84,"chunkHashes":["85cc3a9e97","aa1a2d1cea","bab82adc50","69a6a19d29"]},
    {"path":"docs/aistudio-packs/PACK-04.md","action":"create","baseSha256":null,"targetSha256":"3b95afb60eecc4c3bd7aa1cfe38a3903f77bfb12814228563f4c5815330a2541","targetLines":19,"chunkHashes":["55b427e372"]}
  ]
}
```

### FILE 2/12 — `.github/workflows/honeybee-lock.yml` — MODE: FULL

```yaml
name: Honeybee Lock

# Every change to honeybee/ must carry valid Honeybee Code Studio signatures.
# Make this a required status check on main (Settings → Branches) to lock launches behind Honeybee.
on:
  pull_request:
    paths: ['honeybee/**']
  push:
    paths: ['honeybee/**']
  workflow_dispatch:

jobs:
  verify-signatures:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Verify Honeybee signatures
        run: node tools/honeybee-lock/verify.mjs . | tee -a "$GITHUB_STEP_SUMMARY"
```

### FILE 3/12 — `honeybee/README.md` — MODE: FULL

```markdown
# honeybee/ (Honeybee Lock documents)

This folder is controlled by **Honeybee Code Studio**. ShafiShifa reads it and never writes it.

| File | Who writes it | Effect |
|---|---|---|
| `honeybee-public-key.pem` | Honeybee (once) | Lets ShafiShifa check Honeybee signatures. Public: safe to commit. |
| `launch-manifest.json` | Honeybee (signed) | Launch mode `locked` / `soft-launch` / `live` and feature switches. |
| `certificates/<profileId>.json` | Honeybee (signed) | One credentialed doctor profile. It "lands" in the roster automatically. |

No key, no manifest, an edited file, or an expired file means the site stays **LOCKED**: sample doctors only, no booking.
The private key never comes to this repository. Specification: `tools/honeybee-lock/SPEC.md`.
```

### FILE 4/12 — `server.ts` — MODE: PATCH

Block 1/2:
```ts
<<<<<<< SEARCH
import { generateSitemapXml } from './server/scripts/generateSitemap.ts';
import { runPublicDirectoryBackup } from './server/scripts/backupPublicDirectory.ts';
import { registerRewardRoutes } from './server/rewards.ts';
import { initializeApp as initAdminApp, getApps as getAdminApps, getApp as getAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';
=======
import { generateSitemapXml } from './server/scripts/generateSitemap.ts';
import { runPublicDirectoryBackup } from './server/scripts/backupPublicDirectory.ts';
import { registerRewardRoutes } from './server/rewards.ts';
import { registerHoneybeeRoutes } from './server/honeybeeLock.ts';
import { initializeApp as initAdminApp, getApps as getAdminApps, getApp as getAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';
>>>>>>> REPLACE
```

Block 2/2:
```ts
<<<<<<< SEARCH
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'ShafiShifa Health Ecosystem' });
  });

  // =========================================================================
  // Meta WhatsApp Cloud API Onboarding Webhooks (Active if WHATSAPP_BOT_ENABLED=true)
=======
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'ShafiShifa Health Ecosystem' });
  });

  // Honeybee Lock: signed launch manifest + doctor profile certificates from Honeybee Code Studio
  registerHoneybeeRoutes(app);

  // =========================================================================
  // Meta WhatsApp Cloud API Onboarding Webhooks (Active if WHATSAPP_BOT_ENABLED=true)
>>>>>>> REPLACE
```

### FILE 5/12 — `server/honeybeeLock.ts` — MODE: FULL

```ts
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
```

### FILE 6/12 — `src/App.tsx` — MODE: PATCH

Block 1/5:
```tsx
<<<<<<< SEARCH
  type CartItem,
} from './components/EcosystemModals';
import type { ClinicalDepartment, DoctorProfile, PharmacyProduct } from './data/departments';

export function App() {
  const [lang, setLang] = useState<'en' | 'ur'>('en');
=======
  type CartItem,
} from './components/EcosystemModals';
import type { ClinicalDepartment, DoctorProfile, PharmacyProduct } from './data/departments';
import { useHoneybee } from './honeybee/useHoneybee';
import { HoneybeeLaunchBanner } from './components/HoneybeeLaunchBanner';

export function App() {
  const [lang, setLang] = useState<'en' | 'ur'>('en');
>>>>>>> REPLACE
```

Block 2/5:
```tsx
<<<<<<< SEARCH
  const [showCivilianModal, setShowCivilianModal] = useState(false);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [showMyHealthModal, setShowMyHealthModal] = useState(false);

  const [delName, setDelName] = useState('');
  const [delIdentifier, setDelIdentifier] = useState('');
=======
  const [showCivilianModal, setShowCivilianModal] = useState(false);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [showMyHealthModal, setShowMyHealthModal] = useState(false);
  const [prelaunchDoctor, setPrelaunchDoctor] = useState<DoctorProfile | null>(null);

  // Honeybee Lock: booking and profile landing are controlled by signed Honeybee documents.
  const honeybee = useHoneybee();
  const requestBooking = (doctor: DoctorProfile, dept: ClinicalDepartment) => {
    if (honeybee.canBook(doctor)) setBookingTarget({ doctor, dept });
    else setPrelaunchDoctor(doctor);
  };

  const [delName, setDelName] = useState('');
  const [delIdentifier, setDelIdentifier] = useState('');
>>>>>>> REPLACE
```

Block 3/5:
```tsx
<<<<<<< SEARCH
            {/* Shafi Shifa Recommended Trusted and Verified Doctors + 40 Departments */}
            <TopVerifiedSpecialistsRadialHub
              lang={lang}
              onBookDoctor={(doctor, dept) => setBookingTarget({ doctor, dept })}
            />

            {/* Medical Services, ShafiPharm Express, Allied Health, 6-Stage Flow, AI Matchmaker */}
=======
            {/* Shafi Shifa Recommended Trusted and Verified Doctors + 40 Departments */}
            <TopVerifiedSpecialistsRadialHub
              lang={lang}
              onBookDoctor={requestBooking}
              certifiedProfiles={honeybee.profiles}
              showSamples={honeybee.status.features.sampleProfiles}
              banner={<HoneybeeLaunchBanner status={honeybee.status} lang={lang} />}
            />

            {/* Medical Services, ShafiPharm Express, Allied Health, 6-Stage Flow, AI Matchmaker */}
>>>>>>> REPLACE
```

Block 4/5:
```tsx
<<<<<<< SEARCH
              onSelectGateway={setActiveGateway}
              onAddToCart={handleAddToCart}
              onOpenPrescriptionModal={() => setShowCartModal(true)}
              onBookDoctor={(doctor, dept) => setBookingTarget({ doctor, dept })}
            />

            {/* Gujranwala 36 City Nodes Interactive Map */}
=======
              onSelectGateway={setActiveGateway}
              onAddToCart={handleAddToCart}
              onOpenPrescriptionModal={() => setShowCartModal(true)}
              onBookDoctor={requestBooking}
            />

            {/* Gujranwala 36 City Nodes Interactive Map */}
>>>>>>> REPLACE
```

Block 5/5:
```tsx
<<<<<<< SEARCH
          </main>
        )}
      </div>

      {bookingTarget && (
        <DoctorBookingModal
=======
          </main>
        )}
      </div>

      {prelaunchDoctor && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Booking not open yet"
          onClick={() => setPrelaunchDoctor(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-amber-700/35 bg-[#FAF7F0] p-6 space-y-3 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-[11px] font-courier uppercase tracking-wider font-bold text-amber-900">
              Honeybee Lock · {honeybee.status.mode.replace('-', ' ')}
            </div>
            <h3 className="font-gazette text-xl font-bold text-stone-900">
              {lang === 'ur' ? 'بکنگ ابھی دستیاب نہیں' : 'Booking opens at the official launch'}
            </h3>
            <p className="text-sm text-stone-700 leading-relaxed">
              {prelaunchDoctor.isSample
                ? `${prelaunchDoctor.name} is a sample profile. Real doctors become bookable after credentialing on Honeybee Code Studio.`
                : `${prelaunchDoctor.name} is credentialed. Booking switches on when Honeybee Code Studio signs the launch.`}
            </p>
            <p className="text-xs text-stone-500">For emergencies call Rescue 1122.</p>
            <button
              type="button"
              onClick={() => setPrelaunchDoctor(null)}
              className="w-full py-2.5 rounded-lg bg-stone-900 text-white text-sm font-semibold"
            >
              {lang === 'ur' ? 'ٹھیک ہے' : 'OK'}
            </button>
          </div>
        </div>
      )}

      {bookingTarget && (
        <DoctorBookingModal
>>>>>>> REPLACE
```

### FILE 7/12 — `src/components/HoneybeeLaunchBanner.tsx` — MODE: FULL

```tsx
import React from 'react';
import { Lock, ShieldCheck, Sparkles } from 'lucide-react';
import type { HoneybeeStatus } from '../honeybee/protocol';
import { honeybeeOnboardingUrl } from '../config';

const COPY = {
  locked: {
    en: 'Pre-launch edition. Doctor profiles land here only after secure credentialing on Honeybee Code Studio. Doctors shown below are samples.',
    ur: 'پری لانچ ایڈیشن۔ ڈاکٹرز کے پروفائل صرف ہنی بی کوڈ اسٹوڈیو پر محفوظ تصدیق کے بعد یہاں شائع ہوں گے۔ نیچے دکھائے گئے ڈاکٹرز نمونہ ہیں۔',
  },
  'soft-launch': {
    en: 'Soft launch. Profiles marked "Honeybee Verified" are credentialed; sample profiles remain labelled.',
    ur: 'سافٹ لانچ۔ "ہنی بی تصدیق شدہ" پروفائل مستند ہیں؛ نمونہ پروفائل واضح طور پر نشان زدہ ہیں۔',
  },
  live: {
    en: 'Official launch. Every bookable doctor has been credentialed by Honeybee Code Studio.',
    ur: 'باضابطہ آغاز۔ ہر قابلِ بکنگ ڈاکٹر کی تصدیق ہنی بی کوڈ اسٹوڈیو نے کی ہے۔',
  },
} as const;

export const HoneybeeLaunchBanner: React.FC<{ status: HoneybeeStatus; lang: 'en' | 'ur' }> = ({ status, lang }) => {
  const Icon = status.mode === 'locked' ? Lock : status.mode === 'live' ? ShieldCheck : Sparkles;
  const onboarding = honeybeeOnboardingUrl();
  return (
    <div
      role="status"
      className="rounded-xl border border-amber-700/35 bg-[#FFFDF7] px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3"
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <Icon className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0 space-y-1">
          <div className="text-[11px] font-courier uppercase tracking-wider font-bold text-amber-900">
            Honeybee Lock · {status.mode.replace('-', ' ')}
            {status.certifiedCount > 0 ? ` · ${status.certifiedCount} certified` : ''}
          </div>
          <p className={`text-stone-700 ${lang === 'ur' ? 'font-urdu text-sm' : 'text-xs leading-relaxed'}`} dir={lang === 'ur' ? 'rtl' : 'ltr'}>
            {COPY[status.mode][lang]}
          </p>
        </div>
      </div>
      {onboarding && status.mode !== 'live' && (
        <a
          href={onboarding}
          target="_blank"
          rel="noopener"
          className="shrink-0 px-3.5 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 text-center"
        >
          {lang === 'ur' ? 'ڈاکٹر آن بورڈنگ' : 'Doctor onboarding →'}
        </a>
      )}
    </div>
  );
};
```

### FILE 8/12 — `src/components/TopVerifiedSpecialistsRadialHub.tsx` — MODE: PATCH

Block 1/6:
```tsx
<<<<<<< SEARCH
  X,
  CalendarCheck,
} from 'lucide-react';
import { ALL_DEPARTMENTS, type ClinicalDepartment, type DoctorProfile } from '../data/departments';

interface HubProps {
  lang: 'en' | 'ur';
  onBookDoctor: (doctor: DoctorProfile, dept: ClinicalDepartment) => void;
}

export const TopVerifiedSpecialistsRadialHub: React.FC<HubProps> = ({ lang, onBookDoctor }) => {
  const [filter, setFilter] = useState<'all' | 'medicine' | 'surgery'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState<number>(1);
=======
  X,
  CalendarCheck,
} from 'lucide-react';
import { ALL_DEPARTMENTS as STATIC_DEPARTMENTS, type ClinicalDepartment, type DoctorProfile } from '../data/departments';
import type { CertifiedProfile } from '../honeybee/useHoneybee';

interface HubProps {
  lang: 'en' | 'ur';
  onBookDoctor: (doctor: DoctorProfile, dept: ClinicalDepartment) => void;
  /** Profiles that landed through Honeybee Code Studio (signed certificates). */
  certifiedProfiles?: CertifiedProfile[];
  /** Keep sample (demo) doctors visible. Controlled by the signed Honeybee manifest. */
  showSamples?: boolean;
  /** Rendered under the section header (Honeybee Lock banner). */
  banner?: React.ReactNode;
}

/** Badge text that never calls a sample doctor "verified". */
function profileBadge(doc: DoctorProfile): string {
  if ((doc as Partial<CertifiedProfile>).honeybeeCertified) return 'Honeybee Verified';
  return doc.onCall247 ? '24/7 On-Call · Sample' : 'Sample';
}

export const TopVerifiedSpecialistsRadialHub: React.FC<HubProps> = ({
  lang,
  onBookDoctor,
  certifiedProfiles = [],
  showSamples = true,
  banner,
}) => {
  // Certified doctors are placed first in their department; samples follow (or are hidden).
  const ALL_DEPARTMENTS = useMemo<ClinicalDepartment[]>(
    () =>
      STATIC_DEPARTMENTS.map((dept) => {
        const certified = certifiedProfiles.filter((p) => p.departmentSlug === dept.slug);
        const samples = showSamples ? dept.doctors : [];
        return { ...dept, doctors: [...certified, ...samples] };
      }),
    [certifiedProfiles, showSamples]
  );

  const [filter, setFilter] = useState<'all' | 'medicine' | 'surgery'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState<number>(1);
>>>>>>> REPLACE
```

Block 2/6:
```tsx
<<<<<<< SEARCH
        dept.doctors.some((doc) => doc.name.toLowerCase().includes(q))
      );
    });
  }, [filter, searchQuery]);

  const activeDept = useMemo(() => {
    return (
=======
        dept.doctors.some((doc) => doc.name.toLowerCase().includes(q))
      );
    });
  }, [filter, searchQuery, ALL_DEPARTMENTS]);

  const activeDept = useMemo(() => {
    return (
>>>>>>> REPLACE
```

Block 3/6:
```tsx
<<<<<<< SEARCH
      filteredDepartments[0] ||
      ALL_DEPARTMENTS[0]
    );
  }, [filteredDepartments, selectedDeptId]);

  const featuredRecommended = useMemo(
    () => [
      { doctor: ALL_DEPARTMENTS[0].doctors[0], dept: ALL_DEPARTMENTS[0] },
      { doctor: ALL_DEPARTMENTS[4].doctors[1], dept: ALL_DEPARTMENTS[4] },
      { doctor: ALL_DEPARTMENTS[20].doctors[1], dept: ALL_DEPARTMENTS[20] },
    ],
    []
  );

  return (
    <section id="departments" className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-8">
=======
      filteredDepartments[0] ||
      ALL_DEPARTMENTS[0]
    );
  }, [filteredDepartments, selectedDeptId, ALL_DEPARTMENTS]);

  const featuredRecommended = useMemo(() => {
    // Certified profiles take the featured slots first; samples fill the rest (when allowed).
    const picks: { doctor: DoctorProfile; dept: ClinicalDepartment }[] = [];
    for (const p of certifiedProfiles) {
      const dept = ALL_DEPARTMENTS.find((d) => d.slug === p.departmentSlug);
      if (dept && picks.length < 3) picks.push({ doctor: p, dept });
    }
    const fallback: [number, number][] = [[0, 0], [4, 1], [20, 1]];
    for (const [di, ci] of fallback) {
      const dept = ALL_DEPARTMENTS[di];
      const doctor = dept?.doctors[ci] ?? dept?.doctors[0];
      if (picks.length < 3 && doctor && !picks.some((x) => x.doctor.id === doctor.id)) picks.push({ doctor, dept });
    }
    return picks;
  }, [ALL_DEPARTMENTS, certifiedProfiles]);

  return (
    <section id="departments" className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-8">
>>>>>>> REPLACE
```

Block 4/6:
```tsx
<<<<<<< SEARCH
        </div>
      </div>

      {/* Featured Recommended Doctors Strip */}
      <div className="grid gap-5 md:grid-cols-3">
        {featuredRecommended.map(({ doctor, dept }) => (
=======
        </div>
      </div>

      {banner}

      {/* Featured Recommended Doctors Strip */}
      <div className="grid gap-5 md:grid-cols-3">
        {featuredRecommended.map(({ doctor, dept }) => (
>>>>>>> REPLACE
```

Block 5/6:
```tsx
<<<<<<< SEARCH
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span className="font-courier text-emerald-900 font-semibold">{doctor.pmdcNumber}</span>
                <span>{doctor.onCall247 ? '24/7 On-Call · Sample' : 'Verified · Sample'}</span>
              </div>
              <h3 className="font-gazette text-lg font-bold text-stone-900">{doctor.name}</h3>
              <p className="text-xs font-medium text-emerald-800">
=======
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span className="font-courier text-emerald-900 font-semibold">{doctor.pmdcNumber}</span>
                <span>{profileBadge(doctor)}</span>
              </div>
              <h3 className="font-gazette text-lg font-bold text-stone-900">{doctor.name}</h3>
              <p className="text-xs font-medium text-emerald-800">
>>>>>>> REPLACE
```

Block 6/6:
```tsx
<<<<<<< SEARCH
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span className="font-courier text-emerald-900 font-semibold">{doc.pmdcNumber}</span>
                  <span>{doc.onCall247 ? '24/7 On-Call · Sample' : 'Sample'}</span>
                </div>
                <div className="font-semibold text-base text-stone-900">{doc.name}</div>
                <div className="text-xs text-stone-600">{doc.qualifications} · {doc.experienceYears} yrs exp</div>
=======
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span className="font-courier text-emerald-900 font-semibold">{doc.pmdcNumber}</span>
                  <span>{profileBadge(doc)}</span>
                </div>
                <div className="font-semibold text-base text-stone-900">{doc.name}</div>
                <div className="text-xs text-stone-600">{doc.qualifications} · {doc.experienceYears} yrs exp</div>
>>>>>>> REPLACE
```

### FILE 9/12 — `src/dev/PackVerifier.tsx` — MODE: PATCH

Block 1/1:
```tsx
<<<<<<< SEARCH
  ...import.meta.glob('/server/**/*.ts', { query: '?raw', import: 'default' }),
  ...import.meta.glob('/scripts/**/*.{js,mjs,ts}', { query: '?raw', import: 'default' }),
  ...import.meta.glob('/docs/**/*.md', { query: '?raw', import: 'default' }),
};

const MANIFESTS_RAW = import.meta.glob('/src/dev/packs/*.json', {
=======
  ...import.meta.glob('/server/**/*.ts', { query: '?raw', import: 'default' }),
  ...import.meta.glob('/scripts/**/*.{js,mjs,ts}', { query: '?raw', import: 'default' }),
  ...import.meta.glob('/docs/**/*.md', { query: '?raw', import: 'default' }),
  ...import.meta.glob('/honeybee/**/*.{json,md,pem}', { query: '?raw', import: 'default' }),
};

const MANIFESTS_RAW = import.meta.glob('/src/dev/packs/*.json', {
>>>>>>> REPLACE
```

### FILE 10/12 — `src/honeybee/protocol.ts` — MODE: FULL

```ts
/**
 * Honeybee Lock protocol v1: shared by server/honeybeeLock.ts, the browser and tools/honeybee-lock/*.
 *
 * ShafiShifa never decides on its own to go live or to show a doctor as verified.
 * Honeybee Code Studio signs two kinds of documents with its Ed25519 private key:
 *   1. honeybee/launch-manifest.json      : launch mode + feature switches + revocations
 *   2. honeybee/certificates/<id>.json    : one per credentialed doctor profile ("profile landing")
 * ShafiShifa only holds the PUBLIC key, so it can check signatures but can never forge them.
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
    feePkr: number;
    timings: string;
    experienceYears: number;
    photoUrl?: string;      // only with photo consent
    photoConsent: boolean;
  };
  pmdcVerifiedAt: string;
  issuedAt: string;
  expiresAt: string;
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
```

### FILE 11/12 — `src/honeybee/useHoneybee.ts` — MODE: FULL

```ts
import { useEffect, useState } from 'react';
import { HONEYBEE_PROTOCOL, LOCKED_FEATURES, type HoneybeeStatus } from './protocol';
import type { DoctorProfile } from '../data/departments';

export interface CertifiedProfile extends DoctorProfile {
  departmentSlug: string;
  pmdcVerifiedAt: string;
  photoUrl?: string;
  honeybeeCertified: true;
}

const FAIL_CLOSED: HoneybeeStatus = {
  protocol: HONEYBEE_PROTOCOL,
  mode: 'locked',
  features: LOCKED_FEATURES,
  keyConfigured: false,
  manifestValid: false,
  reason: 'Honeybee status could not be loaded, so the site stays locked.',
  issuedAt: null,
  expiresAt: null,
  certifiedCount: 0,
  checkedAt: new Date(0).toISOString(),
};

/** Reads the server-verified Honeybee Lock status. Any error → LOCKED (fail closed). */
export function useHoneybee() {
  const [status, setStatus] = useState<HoneybeeStatus>(FAIL_CLOSED);
  const [profiles, setProfiles] = useState<CertifiedProfile[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const s = (await (await fetch('/api/honeybee/status', { cache: 'no-store' })).json()) as HoneybeeStatus;
        if (!alive || s?.protocol !== HONEYBEE_PROTOCOL) return;
        setStatus(s);
        if (s.features.doctorProfiles) {
          const p = await (await fetch('/api/honeybee/profiles', { cache: 'no-store' })).json();
          if (!alive) return;
          setProfiles(
            (p.profiles || []).map(
              (c: any): CertifiedProfile => ({
                id: `hb-${c.profileId}`,
                name: c.name,
                gender: c.gender,
                pmdcNumber: c.pmdcNumber,
                qualifications: c.qualifications,
                hospital: c.hospital,
                zone: c.zone,
                feePkr: c.feePkr,
                timings: c.timings,
                onCall247: false,
                experienceYears: c.experienceYears,
                empathyScore: 0,
                precisionScore: 0,
                quoteEn: '',
                quoteUr: '',
                isSample: false,
                departmentSlug: c.departmentSlug,
                pmdcVerifiedAt: c.pmdcVerifiedAt,
                photoUrl: c.photoUrl,
                honeybeeCertified: true,
              })
            )
          );
        }
      } catch {
        /* stay locked */
      } finally {
        if (alive) setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  /** A doctor may be booked only if Honeybee certified them AND the signed manifest allows booking. */
  const canBook = (doctor: DoctorProfile) =>
    status.features.booking && (doctor as Partial<CertifiedProfile>).honeybeeCertified === true;

  return { status, profiles, loaded, canBook };
}
```

### FILE 12/12 — `docs/aistudio-packs/PACK-04.md` — MODE: FULL

```markdown
# PACK-04 — Honeybee Lock: signed launch gate + doctor profile landing via Honeybee Code Studio

Cut from commit `e1b12b6` → `a50b6a6` on 2026-11-29T21:26:04+00:00.
Net change: 10 files, +536 / −17 lines (computed by git).

| File | Action | Mode | +/− | Target SHA-256 (12) |
|---|---|---|---|---|
| .github/workflows/honeybee-lock.yml | create | FULL | +21/−0 | c9c8165f7c95 |
| honeybee/README.md | create | FULL | +12/−0 | 1ab7953d8ae1 |
| server.ts | modify | PATCH | +4/−0 | 5bbc61b12edd |
| server/honeybeeLock.ts | create | FULL | +154/−0 | 6c669c1b95d7 |
| src/App.tsx | modify | PATCH | +50/−2 | 942560314b6f |
| src/components/HoneybeeLaunchBanner.tsx | create | FULL | +53/−0 | 28a02c929275 |
| src/components/TopVerifiedSpecialistsRadialHub.tsx | modify | PATCH | +54/−15 | d10e2c6e300e |
| src/dev/PackVerifier.tsx | modify | PATCH | +1/−0 | 322c4501fa85 |
| src/honeybee/protocol.ts | create | FULL | +103/−0 | 7f4c52d490a9 |
| src/honeybee/useHoneybee.ts | create | FULL | +84/−0 | 28c1a948cc85 |

Real line-by-line net change: `node scripts/verify-pack.mjs PACK-04 --diff`, or the GitHub Action job summary. Verification: open the preview with `?verify=PACK-04`.
```

## REPORT CONTRACT (your final message, exactly this shape)
```
PACK PACK-04 — APPLIER SELF-REPORT (unverified until the verifier page is pasted below)
Files written as instructed: <list the FILE numbers you wrote, e.g. 1,2,3>
Files NOT written or only partly written: <list with the reason, or NONE>
PATCH blocks I could not locate: <file + block number, or NONE>
Edits I made that were NOT in this pack: <must be NONE; if not NONE, list every one>
Packages installed: <must be NONE>
Next step for the human: open the preview URL with ?verify=PACK-04 and paste the VERIFIER REPORT here.
Expected manifest seal: c51bb0ec2af9
```
Rules: no percentages, no "all good", no hash values, no summary of features. Only the facts above.

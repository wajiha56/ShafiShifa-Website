# AI STUDIO CHANGE PACK PACK-09 — Instant Honeybee publishing: one approval appears on website, Play Store and App Store apps

Manifest seal: **a3a5d59e3f3e** · Base commit: `f1a7e6e` · Files: 5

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
| 1 | src/dev/packs/PACK-09.json | create | FULL | manifest |
| 2 | server.ts | modify | PATCH | +2/−2 |
| 3 | server/honeybeeLock.ts | modify | FULL | +161/−44 |
| 4 | src/honeybee/protocol.ts | modify | FULL | +12/−0 |
| 5 | docs/aistudio-packs/PACK-09.md | create | FULL | changelog |

<details><summary>diff: server/honeybeeLock.ts</summary>

```diff
--- a/server/honeybeeLock.ts
+++ b/server/honeybeeLock.ts
@@ -9,22 +9,50 @@
   signingPayload,
   type LaunchManifest,
   type ProfileCertificate,
+  type RevocationNotice,
   type HoneybeeStatus,
 } from '../src/honeybee/protocol.ts';
 
 /**
  * Honeybee Lock: server side. Verifies Ed25519 signatures from Honeybee Code Studio.
- * Public key source (first found wins):
- *   1. env HONEYBEE_PUBLIC_KEY  (PEM text, or base64 of the PEM)
- *   2. honeybee/honeybee-public-key.pem in the repo
- * No key, no manifest, bad signature, expired → LOCKED.
+ *
+ * Two ways documents arrive (both carry Honeybee's signature, both are re-checked on every read):
+ *   1. Repo files in honeybee/ (launch-manifest.json, certificates/*.json): audit trail, GitHub-locked
+ *   2. LIVE push from Honeybee's review console: POST /api/honeybee/{certificates,revocations,manifest}
+ *      stored in a LiveStore (Firestore in production). Instant: website + Play Store app (TWA)
+ *      + App Store app all read /api/honeybee/*, so one approval appears in all three at once.
+ *
+ * Public key: env HONEYBEE_PUBLIC_KEY (PEM or base64 PEM), else honeybee/honeybee-public-key.pem.
+ * No key, no valid manifest, bad signature, expired → LOCKED.
  */
 
-// Folder holding the signed documents. Override with HONEYBEE_DIR (e.g. a mounted secret volume).
+type AnyDoc = LaunchManifest | ProfileCertificate | RevocationNotice;
+
+export interface LiveStore {
+  list(): Promise<AnyDoc[]>;
+  put(id: string, doc: AnyDoc): Promise<void>;
+}
+
+/** In-memory store (tests / when Firestore is unavailable). */
+export function memoryHoneybeeStore(): LiveStore {
+  const m = new Map<string, AnyDoc>();
+  return { list: async () => [...m.values()], put: async (id, doc) => void m.set(id, doc) };
+}
+
+/** Firestore store: collection honeybee_documents. Documents are stored exactly as signed. */
+// eslint-disable-next-line @typescript-eslint/no-explicit-any
+export function firestoreHoneybeeStore(db: any): LiveStore {
+  const col = () => db.collection('honeybee_documents');
+  return {
+    list: async () => (await col().get()).docs.map((d: any) => JSON.parse((d.data() as { json: string }).json)),
+    // stored as a JSON string so Firestore cannot reorder or retype fields (signature stays valid)
+    put: async (id, doc) => void (await col().doc(id).set({ json: JSON.stringify(doc), receivedAt: new Date().toISOString() })),
+  };
+}
+
 const honeybeeDir = () => process.env.HONEYBEE_DIR || path.join(process.cwd(), 'honeybee');
 const CACHE_MS = 60_000;
-
-let cache: { at: number; status: HoneybeeStatus; certs: ProfileCertificate[] } | null = null;
+const PROFILE_ID = /^[A-Za-z0-9_-]{1,64}$/;
 
 function loadPublicKey(): crypto.KeyObject | null {
   try {
@@ -44,12 +72,17 @@
 
 function verifyDoc(doc: { signature?: { alg: string; value: string } }, key: crypto.KeyObject): boolean {
   try {
-    if (!doc.signature || doc.signature.alg !== 'Ed25519') return false;
+    if (!doc?.signature || doc.signature.alg !== 'Ed25519') return false;
     return crypto.verify(null, Buffer.from(signingPayload(doc), 'utf8'), key, Buffer.from(doc.signature.value, 'base64'));
   } catch {
     return false;
   }
 }
+
+const ours = (d: any) => d && d.protocol === HONEYBEE_PROTOCOL && d.issuer === HONEYBEE_ISSUER;
+const isManifest = (d: any): d is LaunchManifest => ours(d) && d.site === 'shafishifa.com' && typeof d.mode === 'string' && !d.type;
+const isCert = (d: any): d is ProfileCertificate => ours(d) && d.type === 'doctor-profile' && PROFILE_ID.test(d.profileId);
+const isRevocation = (d: any): d is RevocationNotice => ours(d) && d.type === 'revocation' && PROFILE_ID.test(d.profileId);
 
 function inDate(issuedAt: string, expiresAt: string, now: number): boolean {
   const a = Date.parse(issuedAt);
@@ -57,12 +90,26 @@
   return Number.isFinite(a) && Number.isFinite(b) && a <= now + 5 * 60_000 && now < b;
 }
 
-function readJson<T>(file: string): T | null {
+function readJson(file: string): any {
   try {
-    return JSON.parse(fs.readFileSync(file, 'utf8')) as T;
+    return JSON.parse(fs.readFileSync(file, 'utf8'));
   } catch {
     return null;
   }
+}
+
+function repoDocs(): { doc: AnyDoc; source: 'repo' }[] {
+  const out: { doc: AnyDoc; source: 'repo' }[] = [];
+  const m = readJson(path.join(honeybeeDir(), 'launch-manifest.json'));
+  if (m) out.push({ doc: m, source: 'repo' });
+  const certDir = path.join(honeybeeDir(), 'certificates');
+  if (fs.existsSync(certDir)) {
+    for (const f of fs.readdirSync(certDir)) if (f.endsWith('.json')) {
+      const c = readJson(path.join(certDir, f));
+      if (c) out.push({ doc: c, source: 'repo' });
+    }
+  }
+  return out;
 }
 
 function locked(reason: string, keyConfigured: boolean, now: number): HoneybeeStatus {
@@ -80,31 +127,52 @@
   };
 }
 
-export function evaluateHoneybeeLock(now = Date.now()): { status: HoneybeeStatus; certs: ProfileCertificate[] } {
+export function evaluateHoneybeeLock(
+  now = Date.now(),
+  liveDocs: AnyDoc[] = []
+): { status: HoneybeeStatus; certs: ProfileCertificate[] } {
   const key = loadPublicKey();
   if (!key) return { status: locked('No Honeybee public key configured yet (pre-launch).', false, now), certs: [] };
 
-  const manifest = readJson<LaunchManifest>(path.join(honeybeeDir(), 'launch-manifest.json'));
-  if (!manifest) return { status: locked('No signed launch manifest from Honeybee yet.', true, now), certs: [] };
-  if (manifest.protocol !== HONEYBEE_PROTOCOL || manifest.issuer !== HONEYBEE_ISSUER || manifest.site !== 'shafishifa.com')
-    return { status: locked('Launch manifest has the wrong protocol, issuer or site.', true, now), certs: [] };
-  if (!verifyDoc(manifest, key))
-    return { status: locked('Launch manifest signature is invalid (file edited without Honeybee key).', true, now), certs: [] };
-  if (!inDate(manifest.issuedAt, manifest.expiresAt, now))
-    return { status: locked('Launch manifest is expired or not yet valid.', true, now), certs: [] };
-
-  const revoked = new Set(manifest.revokedProfileIds || []);
-  const certs: ProfileCertificate[] = [];
-  const certDir = path.join(honeybeeDir(), 'certificates');
-  if (manifest.features.doctorProfiles && fs.existsSync(certDir)) {
-    for (const f of fs.readdirSync(certDir)) {
-      if (!f.endsWith('.json')) continue;
-      const c = readJson<ProfileCertificate>(path.join(certDir, f));
-      if (!c || c.protocol !== HONEYBEE_PROTOCOL || c.issuer !== HONEYBEE_ISSUER || c.type !== 'doctor-profile') continue;
-      if (revoked.has(c.profileId) || !inDate(c.issuedAt, c.expiresAt, now) || !verifyDoc(c, key)) continue;
-      certs.push(c);
-    }
-  }
+  const all = [...repoDocs(), ...liveDocs.map((doc) => ({ doc, source: 'live' as const }))];
+  const valid = all.filter(({ doc }) => verifyDoc(doc as any, key));
+
+  // Newest valid, in-date manifest wins (repo or live).
+  const manifests = valid
+    .filter(({ doc }) => isManifest(doc) && inDate(doc.issuedAt, doc.expiresAt, now))
+    .sort((a, b) => Date.parse((b.doc as LaunchManifest).issuedAt) - Date.parse((a.doc as LaunchManifest).issuedAt));
+  if (!manifests.length) {
+    const anyManifest = all.some(({ doc }) => isManifest(doc));
+    return {
+      status: locked(
+        anyManifest ? 'Launch manifest is unsigned, edited, expired or not yet valid.' : 'No signed launch manifest from Honeybee yet.',
+        true,
+        now
+      ),
+      certs: [],
+    };
+  }
+  const { doc: manifestDoc, source } = manifests[0];
+  const manifest = manifestDoc as LaunchManifest;
+
+  // Newest certificate per doctor; a revocation newer than (or equal to) it removes the doctor.
+  const latestCert = new Map<string, ProfileCertificate>();
+  const latestRevocation = new Map<string, number>();
+  for (const { doc } of valid) {
+    if (isCert(doc) && inDate(doc.issuedAt, doc.expiresAt, now)) {
+      const prev = latestCert.get(doc.profileId);
+      if (!prev || Date.parse(doc.issuedAt) > Date.parse(prev.issuedAt)) latestCert.set(doc.profileId, doc);
+    } else if (isRevocation(doc)) {
+      const t = Date.parse(doc.issuedAt);
+      if (Number.isFinite(t)) latestRevocation.set(doc.profileId, Math.max(t, latestRevocation.get(doc.profileId) ?? -Infinity));
+    }
+  }
+  const revokedByManifest = new Set(manifest.revokedProfileIds || []);
+  const certs = manifest.features.doctorProfiles
+    ? [...latestCert.values()].filter(
+        (c) => !revokedByManifest.has(c.profileId) && !((latestRevocation.get(c.profileId) ?? -Infinity) >= Date.parse(c.issuedAt))
+      )
+    : [];
 
   return {
     status: {
@@ -118,25 +186,36 @@
       expiresAt: manifest.expiresAt,
       certifiedCount: certs.length,
       checkedAt: new Date(now).toISOString(),
+      source,
     },
     certs,
   };
 }
 
-function current() {
-  const now = Date.now();
-  if (!cache || now - cache.at > CACHE_MS) cache = { at: now, ...evaluateHoneybeeLock(now) };
-  return cache;
-}
-
-export function registerHoneybeeRoutes(app: Express) {
-  app.get('/api/honeybee/status', (_req, res) => {
+export function registerHoneybeeRoutes(app: Express, store: LiveStore = memoryHoneybeeStore()) {
+  let cache: { at: number; status: HoneybeeStatus; certs: ProfileCertificate[] } | null = null;
+
+  const current = async () => {
+    const now = Date.now();
+    if (!cache || now - cache.at > CACHE_MS) {
+      let live: AnyDoc[] = [];
+      try {
+        live = await store.list();
+      } catch (err) {
+        console.error('[honeybee] live store unavailable, using repo documents only', err);
+      }
+      cache = { at: now, ...evaluateHoneybeeLock(now, live) };
+    }
+    return cache;
+  };
+
+  app.get('/api/honeybee/status', async (_req, res) => {
     res.set('Cache-Control', 'no-store');
-    res.json(current().status);
+    res.json((await current()).status);
   });
 
-  app.get('/api/honeybee/profiles', (_req, res) => {
-    const { status, certs } = current();
+  app.get('/api/honeybee/profiles', async (_req, res) => {
+    const { status, certs } = await current();
     res.set('Cache-Control', 'no-store');
     if (!status.features.doctorProfiles) return res.json({ mode: status.mode, profiles: [] });
     res.json({
@@ -151,4 +230,42 @@
       })),
     });
   });
-}
+
+  // ---- LIVE intake from Honeybee Code Studio. The signature IS the authentication. ----
+  const intake =
+    (kind: 'certificate' | 'revocation' | 'manifest') =>
+    async (req: any, res: any) => {
+      const key = loadPublicKey();
+      if (!key) return res.status(503).json({ ok: false, error: 'No Honeybee public key configured on ShafiShifa.' });
+      const doc = req.body;
+      const shapeOk = kind === 'certificate' ? isCert(doc) : kind === 'revocation' ? isRevocation(doc) : isManifest(doc);
+      if (!shapeOk) return res.status(400).json({ ok: false, error: `Not a valid Honeybee ${kind} document.` });
+      if (!verifyDoc(doc, key)) return res.status(401).json({ ok: false, error: 'Signature check failed.' });
+      if (kind !== 'revocation' && !inDate(doc.issuedAt, doc.expiresAt, Date.now()))
+        return res.status(400).json({ ok: false, error: 'Document is expired or not yet valid.' });
+
+      const id =
+        kind === 'manifest'
+          ? `manifest_${Date.parse(doc.issuedAt)}`
+          : `${kind === 'certificate' ? 'cert' : 'rev'}_${doc.profileId}_${Date.parse(doc.issuedAt)}`;
+      try {
+        await store.put(id, doc);
+      } catch (err) {
+        console.error('[honeybee] could not store document', err);
+        return res.status(500).json({ ok: false, error: 'Could not store the document.' });
+      }
+      cache = null; // visible on the next request: website, Play Store app and App Store app
+      const { status, certs } = await current();
+      res.json({
+        ok: true,
+        stored: id,
+        mode: status.mode,
+        live: kind === 'certificate' ? certs.some((c) => c.profileId === doc.profileId) : undefined,
+        certifiedCount: status.certifiedCount,
+      });
+    };
+
+  app.post('/api/honeybee/certificates', intake('certificate'));
+  app.post('/api/honeybee/revocations', intake('revocation'));
+  app.post('/api/honeybee/manifest', intake('manifest'));
+}
```
</details>

<details><summary>diff: src/honeybee/protocol.ts</summary>

```diff
--- a/src/honeybee/protocol.ts
+++ b/src/honeybee/protocol.ts
@@ -61,6 +61,17 @@
   signature?: HoneybeeSignature;
 }
 
+/** Signed revocation: removes a doctor everywhere at once (a newer certificate re-enables them). */
+export interface RevocationNotice {
+  protocol: typeof HONEYBEE_PROTOCOL;
+  issuer: typeof HONEYBEE_ISSUER;
+  type: 'revocation';
+  profileId: string;
+  reason?: string;
+  issuedAt: string;
+  signature?: HoneybeeSignature;
+}
+
 /** Public status that the server returns to the browser. */
 export interface HoneybeeStatus {
   protocol: typeof HONEYBEE_PROTOCOL;
@@ -73,6 +84,7 @@
   expiresAt: string | null;
   certifiedCount: number;
   checkedAt: string;
+  source?: 'repo' | 'live';   // where the active launch manifest came from
 }
 
 export const LOCKED_FEATURES: LaunchManifest['features'] = {
```
</details>

## FILES

### FILE 1/5 — `src/dev/packs/PACK-09.json` — MODE: FULL

```json
{
  "packId": "PACK-09",
  "title": "Instant Honeybee publishing: one approval appears on website, Play Store and App Store apps",
  "baseCommit": "f1a7e6e",
  "targetCommit": "78c7c4b",
  "createdAt": "2026-11-29T23:27:28+00:00",
  "files": [
    {"path":"server.ts","action":"modify","baseSha256":"5bbc61b12edd6b093e6045dd2b538283fd9b8b54fe1d29ffd783f852893ac66b","targetSha256":"2cf3b61ee7c7e644d8c1c74b171582d3fec034838992400d0bfd6553649172c3","targetLines":2733,"chunkHashes":["6bb01b6cde","a70ea79061","b6e41733fe","38d8476253","595bdcf994","659578a56a","5dd3bac948","3a46f04271","7d97d713b4","693703e5be","0b87c0ca59","d240b4d565","4df2fc6a4f","6cc85f6899","07ac9374d8","9c77ae3f2f","f892ffadb5","5924b385de","dd45e31b56","1162da924a","af990e9304","a60a324776","ff43cf1b6c","8696a3b424","c1d49ed106","b741c55008","dc5efc777f","37fc424557","6d97263e49","e90646ff98","85c52eef0d","e34edcd477","c8214903db","d7b431a5c2","856e75998b","313c72ebbb","f1e07c1226","a207346662","4b3dab4c05","30b2a98a18","be22747248","170767575f","b22647b792","22846eb299","50e98762a7","888811247a","d2510074fd","72ee4a497c","f581caab17","62cca101f6","123ecd3c3b","8d84a09b00","c3cedb335b","0324eb60d1","05157d76c7","0f12cdda37","13012e8034","3d8098c3ff","674435e991","335360d1e8","7b849fce78","44c9d302cc","4496e9f83e","60324e193f","410f40b224","cd84e04ca9","b9e56bc187","47d575daed","0b501105ca","f48c977ebe","16b49f639c","de2b8120a9","69b877fdff","83b17ef504","c80fb5ac58","2086567c90","6182d02e81","3382320870","99a044ed94","933b60f9ef","c1026cd725","4474e4696d","02eddddd24","fd05e12191","6de291952b","72e1bbd6fd","49e12924ed","9017edd5f5","083855c3e0","8e43e8aca3","67ed02a90a","4105d1a44b","e2d38d06a3","e34d62ed06","c840069142","17d30d7636","939c5b450c","9c8601a518","740c0d4c61","deb2cff206","84ef92e240","7234a7bbd8","2d656c62b6","0fffab1242","7007a3f3f6","f3e68ad4a0","75be41b924","b758bffc22","0d8d2760e2","94e148ae69"]},
    {"path":"server/honeybeeLock.ts","action":"modify","baseSha256":"6c669c1b95d73ba4cbc86173a460fd7d27e01b666ecc435df9dd87dc5921cde1","targetSha256":"d8fadba6c211a38f694c4271841f04679a907dace2f9a7bd3720d91752f1fc41","targetLines":271,"chunkHashes":["3ae532cf2e","6b31dfc96e","3a1e67aede","5731a57f9f","5a3b3b30a3","7f0469e1f4","15921ad777","584ca56a81","d0020d2eb6","14c7c4eb00","19a6be96c7"]},
    {"path":"src/honeybee/protocol.ts","action":"modify","baseSha256":"7f4c52d490a946a767f0ba075b54dca57f78c9d7bf92f473e2eb28c934d8cd3d","targetSha256":"53a2d02862bb73961c6f5c8910eb09425f37aabd4b9178518af7fdcf65622b26","targetLines":115,"chunkHashes":["c36fc22786","127f2ad227","02fe0d232c","c15879a239","a1835deba7"]},
    {"path":"docs/aistudio-packs/PACK-09.md","action":"create","baseSha256":null,"targetSha256":"a751748314fe3aad9d6bd080b37f1786c97d89b6a7952d73e27bb912c1630b51","targetLines":12,"chunkHashes":["4c5a1e2f80"]}
  ]
}
```

### FILE 2/5 — `server.ts` — MODE: PATCH

Block 1/2:
```ts
<<<<<<< SEARCH
import { generateSitemapXml } from './server/scripts/generateSitemap.ts';
import { runPublicDirectoryBackup } from './server/scripts/backupPublicDirectory.ts';
import { registerRewardRoutes } from './server/rewards.ts';
import { registerHoneybeeRoutes } from './server/honeybeeLock.ts';
import { initializeApp as initAdminApp, getApps as getAdminApps, getApp as getAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';
=======
import { generateSitemapXml } from './server/scripts/generateSitemap.ts';
import { runPublicDirectoryBackup } from './server/scripts/backupPublicDirectory.ts';
import { registerRewardRoutes } from './server/rewards.ts';
import { registerHoneybeeRoutes, firestoreHoneybeeStore } from './server/honeybeeLock.ts';
import { initializeApp as initAdminApp, getApps as getAdminApps, getApp as getAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';
>>>>>>> REPLACE
```

Block 2/2:
```ts
<<<<<<< SEARCH
  });

  // Honeybee Lock: signed launch manifest + doctor profile certificates from Honeybee Code Studio
  registerHoneybeeRoutes(app);

  // =========================================================================
  // Meta WhatsApp Cloud API Onboarding Webhooks (Active if WHATSAPP_BOT_ENABLED=true)
=======
  });

  // Honeybee Lock: signed launch manifest + doctor profile certificates from Honeybee Code Studio
  registerHoneybeeRoutes(app, firestoreHoneybeeStore(firestoreDb));

  // =========================================================================
  // Meta WhatsApp Cloud API Onboarding Webhooks (Active if WHATSAPP_BOT_ENABLED=true)
>>>>>>> REPLACE
```

### FILE 3/5 — `server/honeybeeLock.ts` — MODE: FULL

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
        photoUrl: c.profile.photoConsent ? c.profile.photoUrl : undefined,
      })),
    });
  });

  // ---- LIVE intake from Honeybee Code Studio. The signature IS the authentication. ----
  const intake =
    (kind: 'certificate' | 'revocation' | 'manifest') =>
    async (req: any, res: any) => {
      const key = loadPublicKey();
      if (!key) return res.status(503).json({ ok: false, error: 'No Honeybee public key configured on ShafiShifa.' });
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
```

### FILE 4/5 — `src/honeybee/protocol.ts` — MODE: FULL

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
```

### FILE 5/5 — `docs/aistudio-packs/PACK-09.md` — MODE: FULL

```markdown
# PACK-09 — Instant Honeybee publishing: one approval appears on website, Play Store and App Store apps

Cut from commit `f1a7e6e` → `78c7c4b` on 2026-11-29T23:27:28+00:00.
Net change: 3 files, +175 / −46 lines (computed by git).

| File | Action | Mode | +/− | Target SHA-256 (12) |
|---|---|---|---|---|
| server.ts | modify | PATCH | +2/−2 | 2cf3b61ee7c7 |
| server/honeybeeLock.ts | modify | FULL | +161/−44 | d8fadba6c211 |
| src/honeybee/protocol.ts | modify | FULL | +12/−0 | 53a2d02862bb |

Real line-by-line net change: `node scripts/verify-pack.mjs PACK-09 --diff`, or the GitHub Action job summary. Verification: open the preview with `?verify=PACK-09`.
```

## REPORT CONTRACT (your final message, exactly this shape)
```
PACK PACK-09 — APPLIER SELF-REPORT (unverified until the verifier page is pasted below)
Files written as instructed: <list the FILE numbers you wrote, e.g. 1,2,3>
Files NOT written or only partly written: <list with the reason, or NONE>
PATCH blocks I could not locate: <file + block number, or NONE>
Edits I made that were NOT in this pack: <must be NONE; if not NONE, list every one>
Packages installed: <must be NONE>
Next step for the human: open the preview URL with ?verify=PACK-09 and paste the VERIFIER REPORT here.
Expected manifest seal: a3a5d59e3f3e
```
Rules: no percentages, no "all good", no hash values, no summary of features. Only the facts above.

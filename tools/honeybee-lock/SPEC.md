# Honeybee Lock: specification v1 (`honeybee-lock/1`)

**Purpose:** doctor profiles appear on shafishifa.com, and the site officially launches, **only** through Honeybee Code Studio. Everything is locked until Honeybee builds its side. This is already active in ShafiShifa.

## Trust model
- Honeybee holds an **Ed25519 private key** (never shared). ShafiShifa holds only the **public key**.
- ShafiShifa checks signatures on the **server** (`server/honeybeeLock.ts`). The browser only receives the verified result (`/api/honeybee/status`, `/api/honeybee/profiles`) and **fails closed** (locked) on any error.
- Editing a signed file on GitHub without the private key breaks its signature, so the lock holds even against repo collaborators. The GitHub Action `Honeybee Lock` rejects unsigned changes. Make it a required check on `main`.

## Documents
Signed payload = `canonicalJson(document without "signature")`: keys sorted at every level, no whitespace, UTF-8. Signature = `{ "alg": "Ed25519", "keyId": "hb-<12 hex of sha256(public PEM)>", "value": "<base64>" }`.

| Document | Path | Required fields |
|---|---|---|
| Launch manifest | `honeybee/launch-manifest.json` | `protocol`, `issuer:"honeybee-code-studio"`, `site:"shafishifa.com"`, `mode`, `features{doctorProfiles,booking,sampleProfiles}`, `revokedProfileIds[]`, `issuedAt`, `expiresAt` |
| Doctor certificate | `honeybee/certificates/<profileId>.json` | `type:"doctor-profile"`, `profileId`, `departmentSlug` (e.g. `internal-medicine-adult-care`), `profile{…}`, `pmdcVerifiedAt`, `issuedAt`, `expiresAt` |

Templates are in `tools/honeybee-lock/templates/`.

## Modes
| Mode | Roster | Booking |
|---|---|---|
| `locked` (default, also on any error) | samples only, labelled "Sample" | off: shows "opens at official launch" |
| `soft-launch` | certified first ("Honeybee Verified"), samples kept if `sampleProfiles` | only certified doctors, only if `booking:true` |
| `live` | as soft-launch; set `sampleProfiles:false` to remove samples | certified doctors |

Revoke a doctor by adding the id to `revokedProfileIds` (re-sign the manifest). Expiry is enforced automatically.

## Instant publishing (live push), added in PACK-09
Honeybee's review console sends signed documents straight to ShafiShifa. No redeploy is needed, and the documents are visible on the next request:

| Endpoint | Body | Effect |
|---|---|---|
| `POST /api/honeybee/certificates` | signed doctor certificate | doctor appears (website + Play Store app + App Store app) |
| `POST /api/honeybee/revocations` | signed revocation `{type:"revocation", profileId, issuedAt}` | doctor disappears everywhere; a newer certificate re-enables them |
| `POST /api/honeybee/manifest` | signed launch manifest | one-click go signal, mode change or emergency re-lock (newest valid manifest wins) |

The signature is the authentication: unsigned or forged bodies get 401, and wrong shapes get 400. Stored in Firestore `honeybee_documents` as the exact signed JSON and re-verified on every read, so editing the database cannot forge a doctor. Manual push: `node tools/honeybee-lock/publish.mjs signed.json https://shafishifa.com`.
The three apps stay in sync because the Play Store app is a TWA of shafishifa.com, and the App Store app must be built the same way (wrapping the site), never with its own copy of the data.

## Honeybee-side workflow
1. `node tools/honeybee-lock/keygen.mjs ./secure` (once). Commit only the public PEM to `honeybee/`, or set it as env `HONEYBEE_PUBLIC_KEY`.
2. After credentialing a doctor in the Honeybee portal (`/onboarding`), produce a certificate JSON and sign it: `node tools/honeybee-lock/sign.mjs cert.json ./secure/honeybee-private-key.pem honeybee/certificates/<id>.json`.
3. Commit it to the ShafiShifa repo (manually, or later automatically via the GitHub API from Honeybee's backend). The profile lands within about 60 seconds of deploy.
4. Official launch: sign a manifest with `mode:"live"`.

## Deployment notes
- The server reads `honeybee/` from the working directory, or from `HONEYBEE_DIR` if set. Make sure the deploy includes this folder, or mount it.
- Node 18+ is required (Ed25519 in `node:crypto`).

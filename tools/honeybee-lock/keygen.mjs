#!/usr/bin/env node
// Honeybee Code Studio runs this ONCE, on its own secure machine.
//   node tools/honeybee-lock/keygen.mjs <out-dir>
// Writes honeybee-private-key.pem (NEVER commit, NEVER put in ShafiShifa) and honeybee-public-key.pem (commit to honeybee/).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2];
if (!out) { console.error('usage: keygen.mjs <out-dir>'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
const pub = publicKey.export({ type: 'spki', format: 'pem' });
const priv = privateKey.export({ type: 'pkcs8', format: 'pem' });
fs.writeFileSync(path.join(out, 'honeybee-private-key.pem'), priv, { mode: 0o600 });
fs.writeFileSync(path.join(out, 'honeybee-public-key.pem'), pub);
const keyId = 'hb-' + crypto.createHash('sha256').update(pub).digest('hex').slice(0, 12);
console.log(`keyId: ${keyId}\nprivate: ${path.join(out, 'honeybee-private-key.pem')} (keep secret)\npublic:  ${path.join(out, 'honeybee-public-key.pem')} → copy to ShafiShifa repo honeybee/honeybee-public-key.pem`);

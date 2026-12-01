#!/usr/bin/env node
// Push a SIGNED Honeybee document to ShafiShifa instantly (no redeploy).
//   node tools/honeybee-lock/publish.mjs <signed.json> [https://shafishifa.com]
// Picks the endpoint from the document type: doctor-profile → /certificates, revocation → /revocations, manifest → /manifest.
import fs from 'node:fs';
const [file, base = 'https://shafishifa.com'] = process.argv.slice(2);
if (!file) { console.error('usage: publish.mjs <signed.json> [base-url]'); process.exit(1); }
const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
const route = doc.type === 'doctor-profile' ? 'certificates' : doc.type === 'revocation' ? 'revocations' : 'manifest';
const res = await fetch(`${base.replace(/\/$/, '')}/api/honeybee/${route}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(doc),
});
console.log(res.status, await res.text());
process.exit(res.ok ? 0 : 1);

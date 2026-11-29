#!/usr/bin/env node
// Honeybee Code Studio signs a launch manifest or a doctor certificate.
//   node tools/honeybee-lock/sign.mjs <unsigned.json> <private-key.pem> <out.json>
import fs from 'node:fs';
import crypto from 'node:crypto';
import { sign } from './lib.mjs';
const [inp, keyFile, out] = process.argv.slice(2);
if (!out) { console.error('usage: sign.mjs <unsigned.json> <private-key.pem> <out.json>'); process.exit(1); }
const priv = fs.readFileSync(keyFile, 'utf8');
const pub = crypto.createPublicKey(priv).export({ type: 'spki', format: 'pem' });
const keyId = 'hb-' + crypto.createHash('sha256').update(pub).digest('hex').slice(0, 12);
const signed = sign(JSON.parse(fs.readFileSync(inp, 'utf8')), priv, keyId);
fs.writeFileSync(out, JSON.stringify(signed, null, 2) + '\n');
console.log(`signed ${out} with ${keyId}`);

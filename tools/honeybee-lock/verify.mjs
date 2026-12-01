#!/usr/bin/env node
// Verifies every signed document in honeybee/ against honeybee/honeybee-public-key.pem.
// Used by the GitHub Action "Honeybee Lock". Exit 1 if any document is present but invalid.
//   node tools/honeybee-lock/verify.mjs [repo-root]
import fs from 'node:fs';
import path from 'node:path';
import { verify } from './lib.mjs';
const root = process.argv[2] || '.';
const dir = path.join(root, 'honeybee');
const keyFile = path.join(dir, 'honeybee-public-key.pem');
const files = [];
if (fs.existsSync(path.join(dir, 'launch-manifest.json'))) files.push(path.join(dir, 'launch-manifest.json'));
const cdir = path.join(dir, 'certificates');
if (fs.existsSync(cdir)) for (const f of fs.readdirSync(cdir)) if (f.endsWith('.json')) files.push(path.join(cdir, f));
if (!fs.existsSync(keyFile)) {
  console.log(files.length ? `FAIL: ${files.length} signed file(s) but no public key` : 'LOCKED: no public key yet (pre-launch). Nothing to verify.');
  process.exit(files.length ? 1 : 0);
}
const pub = fs.readFileSync(keyFile, 'utf8');
let bad = 0;
for (const f of files) {
  let ok = false;
  try { ok = verify(JSON.parse(fs.readFileSync(f, 'utf8')), pub); } catch {}
  console.log(`${ok ? 'VALID  ' : 'INVALID'} ${path.relative(root, f)}`);
  if (!ok) bad++;
}
if (!files.length) console.log('LOCKED: public key present, no launch manifest yet.');
process.exit(bad ? 1 : 0);

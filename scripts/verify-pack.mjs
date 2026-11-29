#!/usr/bin/env node
/**
 * AI Studio Change-Pack Verifier (command line / CI).
 *   node scripts/verify-pack.mjs PACK-01        # one pack
 *   node scripts/verify-pack.mjs latest         # newest pack only (use this in CI)
 *   node scripts/verify-pack.mjs all            # every pack (older ones may show DRIFT once a later pack re-edits a file)
 *   node scripts/verify-pack.mjs PACK-01 --diff # also print the ACTUAL net change (git diff vs base commit)
 *
 * Same hashing rules as src/dev/packHash.ts and tools/aistudio-pack/make_pack.py.
 * Exit code 0 = every file matches its target, 1 = anything else.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const CHUNK_LINES = 25;
const root = process.cwd();
const norm = (t) => t.replace(/\r\n?/g, '\n').replace(/\s+$/, '') + '\n';
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const fileSha = (t) => sha(norm(t));
const chunks = (t) => {
  const lines = norm(t).split('\n');
  lines.pop();
  const out = [];
  for (let i = 0; i < lines.length; i += CHUNK_LINES) out.push(sha(lines.slice(i, i + CHUNK_LINES).join('\n')).slice(0, 10));
  return out;
};

const want = process.argv[2] || 'all';
const showDiff = process.argv.includes('--diff');
const packDir = path.join(root, 'src/dev/packs');
if (!existsSync(packDir)) {
  console.error('No src/dev/packs directory: Pack 00 (verifier) is not installed.');
  process.exit(1);
}
const packFiles = readdirSync(packDir).filter((f) => f.endsWith('.json')).sort();
// "latest" = the newest pack only. Use it in CI: older packs' targets are legitimately
// superseded when a later pack edits the same file again.
const latestId = packFiles.length ? JSON.parse(readFileSync(path.join(packDir, packFiles.at(-1)), 'utf8')).packId : null;
let allPass = true;
let found = 0;

for (const f of packFiles) {
  const raw = readFileSync(path.join(packDir, f), 'utf8');
  const m = JSON.parse(raw);
  if (want === 'latest' ? m.packId !== latestId : want !== 'all' && m.packId !== want) continue;
  found++;
  const seal = fileSha(raw).slice(0, 12);
  const rows = [];
  let pass = 0;
  for (const e of m.files) {
    const p = path.join(root, e.path);
    let verdict;
    let actual = null;
    let lines = null;
    let block = '-';
    if (!existsSync(p)) verdict = e.action === 'delete' ? 'DELETED_OK' : 'MISSING';
    else {
      const t = readFileSync(p, 'utf8');
      actual = fileSha(t);
      lines = norm(t).split('\n').length - 1;
      if (e.action === 'delete') verdict = actual === e.baseSha256 ? 'STILL_PRESENT' : 'DRIFT';
      else if (actual === e.targetSha256) verdict = 'APPLIED';
      else if (e.baseSha256 && actual === e.baseSha256) verdict = 'NOT_APPLIED';
      else verdict = 'DRIFT';
      if (verdict === 'DRIFT' && e.chunkHashes) {
        const got = chunks(t);
        for (let i = 0; i < Math.max(got.length, e.chunkHashes.length); i++) {
          if (got[i] !== e.chunkHashes[i]) {
            block = `L${i * CHUNK_LINES + 1}-${(i + 1) * CHUNK_LINES}`;
            break;
          }
        }
      }
    }
    if (verdict === 'APPLIED' || verdict === 'DELETED_OK') pass++;
    rows.push(`| ${e.path} | ${e.action} | ${verdict} | ${lines ?? '-'}/${e.action === 'delete' ? '-' : e.targetLines} | ${actual ? actual.slice(0, 12) : '-'} | ${block} |`);
  }
  const ok = pass === m.files.length;
  if (!ok) allPass = false;
  console.log(`## VERIFIER REPORT — ${m.packId} (computed from files on disk)`);
  console.log(`- Pack: ${m.title}\n- Manifest seal: ${seal}\n- Base commit: ${m.baseCommit}\n- Checked at: ${new Date().toISOString()}`);
  console.log(`- Result: ${pass}/${m.files.length} files correct → ${ok ? 'PASS' : 'FAIL'}\n`);
  console.log('| File | Action | Verdict | Lines (actual/target) | Actual SHA-256 (12) | First divergent block |');
  console.log('|---|---|---|---|---|---|');
  console.log(rows.join('\n'));

  if (showDiff) {
    try {
      const paths = m.files.map((e) => e.path);
      const stat = execFileSync('git', ['diff', '--stat', m.baseCommit, '--', ...paths], { encoding: 'utf8' });
      const diff = execFileSync('git', ['diff', m.baseCommit, '--', ...paths], { encoding: 'utf8' });
      console.log(`\n### ACTUAL NET CHANGES since ${m.baseCommit} (git, not the model)\n\`\`\`\n${stat}\`\`\`\n\`\`\`diff\n${diff}\`\`\``);
    } catch {
      console.log(`\n(git diff unavailable: base commit ${m.baseCommit} not in this checkout; fetch it with git fetch --depth=50 origin)`);
    }
  }
  console.log('');
}

if (!found) {
  console.error(`No manifest matched "${want}".`);
  process.exit(1);
}
process.exit(allPass ? 0 : 1);

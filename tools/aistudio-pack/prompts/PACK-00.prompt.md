# AI STUDIO CHANGE PACK PACK-00 — Install the change-pack verifier

Manifest seal: **1156d22ea588** · Base commit: `67d6384` · Files: 8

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
| 1 | src/dev/packs/PACK-00.json | create | FULL | manifest |
| 2 | .github/workflows/verify-packs.yml | create | FULL | +31/−0 |
| 3 | scripts/verify-pack.mjs | create | FULL | +106/−0 |
| 4 | src/dev/PackVerifier.tsx | create | FULL | +212/−0 |
| 5 | src/dev/packHash.ts | create | FULL | +75/−0 |
| 6 | src/main.tsx | modify | FULL | +14/−2 |
| 7 | src/vite-env.d.ts | create | FULL | +1/−0 |
| 8 | docs/aistudio-packs/PACK-00.md | create | FULL | changelog |

<details><summary>diff: src/main.tsx</summary>

```diff
--- a/src/main.tsx
+++ b/src/main.tsx
@@ -1,13 +1,25 @@
-import React from 'react';
+import React, { Suspense, lazy } from 'react';
 import ReactDOM from 'react-dom/client';
 import { App } from './App';
 import { ErrorBoundary } from './components/ErrorBoundary';
 import './index.css';
 
+// AI Studio change-pack verifier: dev preview only (?verify=PACK-01 or ?verify=all).
+// import.meta.env.DEV is false in production builds, so the verifier and the raw
+// source text it reads are never shipped to shafishifa.com.
+const verifyParam = new URLSearchParams(window.location.search).get('verify');
+const PackVerifier = import.meta.env.DEV ? lazy(() => import('./dev/PackVerifier')) : null;
+
 ReactDOM.createRoot(document.getElementById('root')!).render(
   <React.StrictMode>
     <ErrorBoundary>
-      <App />
+      {PackVerifier && verifyParam ? (
+        <Suspense fallback={<div style={{ padding: 24 }}>Loading verifier…</div>}>
+          <PackVerifier requested={verifyParam} />
+        </Suspense>
+      ) : (
+        <App />
+      )}
     </ErrorBoundary>
   </React.StrictMode>
 );
```
</details>

## FILES

### FILE 1/8 — `src/dev/packs/PACK-00.json` — MODE: FULL

```json
{
  "packId": "PACK-00",
  "title": "Install the change-pack verifier",
  "baseCommit": "67d6384",
  "targetCommit": "209ddff",
  "createdAt": "2026-11-29T21:26:03+00:00",
  "files": [
    {"path":".github/workflows/verify-packs.yml","action":"create","baseSha256":null,"targetSha256":"cc0180ea5372adcac7e63b312848c5e341e67a5f3d3f401568dec72df81f8863","targetLines":31,"chunkHashes":["dfd886fa9a","7a402f9a6b"]},
    {"path":"scripts/verify-pack.mjs","action":"create","baseSha256":null,"targetSha256":"a2301f1b401c29d23359be9731509cc7d4153844616f194dfc1678135fee0b7b","targetLines":106,"chunkHashes":["873b014552","fa682db8b4","72f6ac9889","11c5f3984d","92f8bdf172"]},
    {"path":"src/dev/PackVerifier.tsx","action":"create","baseSha256":null,"targetSha256":"bdf508aa42c383938a18d814d095a46798b37516ed6ba03d91bef9d0a41454d0","targetLines":212,"chunkHashes":["4c66af64bc","e7c0223472","a30c59fc7f","e0d8af4b05","f486996da1","e645e56712","ca81195ab0","e761f00717","8ffd30c6a2"]},
    {"path":"src/dev/packHash.ts","action":"create","baseSha256":null,"targetSha256":"ccfe4ded4a26bc1c57261606d74020129d9a42542aab03ff68243e578424f2d7","targetLines":75,"chunkHashes":["f8efcb5b9c","d4ee628347","ff5ab06538"]},
    {"path":"src/main.tsx","action":"modify","baseSha256":"323c7834e031d155d43186d28a4619df9d89957e93ad426212684225bbc51b84","targetSha256":"eddac536668bef90ed4682857e1da0032a1c1aee8281a254262ab609812fc6a4","targetLines":25,"chunkHashes":["a325c03684"]},
    {"path":"src/vite-env.d.ts","action":"create","baseSha256":null,"targetSha256":"65996936fbb042915f7b74a200fcdde7e410f32a669b1ab9597cfaa4b0faddb5","targetLines":1,"chunkHashes":["b440b802c2"]},
    {"path":"docs/aistudio-packs/PACK-00.md","action":"create","baseSha256":null,"targetSha256":"4fd2fe8340d93ec42b5ee4d3721019a2c729cd086a87c265f3e891d2a9f89a10","targetLines":15,"chunkHashes":["49923f3b4b"]}
  ]
}
```

### FILE 2/8 — `.github/workflows/verify-packs.yml` — MODE: FULL

```yaml
name: Verify AI Studio change packs

# Runs whenever AI Studio (or anyone) pushes. The report in the job summary is computed
# from the pushed files, so it cannot be faked by the model that made the change.
on:
  push:
    paths:
      - 'src/**'
      - 'public/**'
      - 'index.html'
      - 'server.ts'
      - 'server/**'
  workflow_dispatch:

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 50
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Hash-check the newest pack and print the real net changes
        run: |
          set -o pipefail
          node scripts/verify-pack.mjs latest --diff | tee pack-report.md
      - name: Publish report
        if: always()
        run: cat pack-report.md >> "$GITHUB_STEP_SUMMARY"
```

### FILE 3/8 — `scripts/verify-pack.mjs` — MODE: FULL

```js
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
```

### FILE 4/8 — `src/dev/PackVerifier.tsx` — MODE: FULL

```tsx
/// <reference types="vite/client" />
/**
 * AI Studio Change-Pack Verifier (dev preview only).
 * Open the preview with  ?verify=PACK-01  (or ?verify=latest, ?verify=all).
 * Note: with ?verify=all, an older pack can show DRIFT on a file that a later pack edited again. That is expected.
 *
 * It reads the REAL source files currently in the project, hashes them, and compares
 * them with the expected hashes in src/dev/packs/<PACK-ID>.json.
 * Nothing here is typed by the AI model: every verdict is computed in your browser.
 */
import React, { useEffect, useMemo, useState } from 'react';
import {
  sha256Hex,
  chunkHashes,
  lineCount,
  CHUNK_LINES,
  type PackManifest,
  type FileResult,
  type FileVerdict,
} from './packHash';

// Raw text loaders for every file a pack may touch (dev server only).
const RAW_LOADERS: Record<string, () => Promise<unknown>> = {
  ...import.meta.glob('/src/**/*.{ts,tsx,css,json,md}', { query: '?raw', import: 'default' }),
  ...import.meta.glob(['/index.html', '/package.json', '/server.ts', '/vite.config.ts'], {
    query: '?raw',
    import: 'default',
  }),
  ...import.meta.glob('/server/**/*.ts', { query: '?raw', import: 'default' }),
  ...import.meta.glob('/scripts/**/*.{js,mjs,ts}', { query: '?raw', import: 'default' }),
  ...import.meta.glob('/docs/**/*.md', { query: '?raw', import: 'default' }),
};

const MANIFESTS_RAW = import.meta.glob('/src/dev/packs/*.json', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

async function readActual(path: string): Promise<string | null | undefined> {
  // undefined = cannot be read from the preview, null = file does not exist
  if (path.startsWith('public/')) {
    try {
      const res = await fetch('/' + path.slice('public/'.length), { cache: 'no-store' });
      if (!res.ok) return null;
      const type = res.headers.get('content-type') || '';
      if (type.includes('text/html') && !path.endsWith('.html')) return null; // SPA fallback = missing
      return await res.text();
    } catch {
      return undefined;
    }
  }
  const loader = RAW_LOADERS['/' + path];
  if (!loader) {
    // Not matched by any glob: either missing, or a file type the preview cannot read.
    const readable = /\.(ts|tsx|css|json|md|html|mjs|js)$/.test(path);
    return readable ? null : undefined;
  }
  try {
    return (await loader()) as string;
  } catch {
    return undefined;
  }
}

async function verifyPack(manifest: PackManifest): Promise<FileResult[]> {
  const results: FileResult[] = [];
  for (const entry of manifest.files) {
    const text = await readActual(entry.path);
    if (text === undefined) {
      results.push({ entry, verdict: 'UNREADABLE', actualSha256: null, actualLines: null, firstDivergentLines: null });
      continue;
    }
    if (text === null) {
      const verdict: FileVerdict = entry.action === 'delete' ? 'DELETED_OK' : 'MISSING';
      results.push({ entry, verdict, actualSha256: null, actualLines: null, firstDivergentLines: null });
      continue;
    }
    const actual = await sha256Hex(text);
    let verdict: FileVerdict;
    if (entry.action === 'delete') verdict = actual === entry.baseSha256 ? 'STILL_PRESENT' : 'DRIFT';
    else if (actual === entry.targetSha256) verdict = 'APPLIED';
    else if (entry.baseSha256 && actual === entry.baseSha256) verdict = 'NOT_APPLIED';
    else verdict = 'DRIFT';

    let firstDivergentLines: FileResult['firstDivergentLines'] = null;
    if (verdict === 'DRIFT' && entry.chunkHashes?.length) {
      const got = await chunkHashes(text);
      const max = Math.max(got.length, entry.chunkHashes.length);
      for (let i = 0; i < max; i++) {
        if (got[i] !== entry.chunkHashes[i]) {
          firstDivergentLines = { from: i * CHUNK_LINES + 1, to: (i + 1) * CHUNK_LINES };
          break;
        }
      }
    }
    results.push({ entry, verdict, actualSha256: actual, actualLines: lineCount(text), firstDivergentLines });
  }
  return results;
}

const OK: FileVerdict[] = ['APPLIED', 'DELETED_OK'];

function buildReport(m: PackManifest, seal: string, results: FileResult[]): string {
  const checkable = results.filter((r) => r.verdict !== 'UNREADABLE');
  const unreadable = results.length - checkable.length;
  const passed = checkable.filter((r) => OK.includes(r.verdict)).length;
  const verdict = passed === checkable.length ? 'PASS' : 'FAIL';
  const lines = [
    `## VERIFIER REPORT — ${m.packId} (computed in browser, not written by the model)`,
    `- Pack: ${m.title}`,
    `- Manifest seal: ${seal}`,
    `- Base commit: ${m.baseCommit}`,
    `- Checked at: ${new Date().toISOString()}`,
    `- Result: ${passed}/${checkable.length} checkable files correct → ${verdict}` +
      (unreadable ? ` (${unreadable} file(s) cannot be read by the preview: confirm with scripts/verify-pack.mjs or the GitHub Action)` : ''),
    '',
    '| File | Action | Verdict | Lines (actual/target) | Actual SHA-256 (12) | First divergent block |',
    '|---|---|---|---|---|---|',
    ...results.map(
      (r) =>
        `| ${r.entry.path} | ${r.entry.action} | ${r.verdict} | ${r.actualLines ?? '-'}/${r.entry.action === 'delete' ? '-' : r.entry.targetLines} | ${r.actualSha256?.slice(0, 12) ?? '-'} | ${r.firstDivergentLines ? `L${r.firstDivergentLines.from}-${r.firstDivergentLines.to}` : '-'} |`
    ),
  ];
  return lines.join('\n');
}

const COLORS: Record<FileVerdict, string> = {
  APPLIED: '#14532D',
  DELETED_OK: '#14532D',
  NOT_APPLIED: '#92400E',
  DRIFT: '#B91C1C',
  MISSING: '#B91C1C',
  STILL_PRESENT: '#B91C1C',
  UNREADABLE: '#57534E',
};

export default function PackVerifier({ requested }: { requested: string }) {
  const manifests = useMemo(() => {
    const all = Object.entries(MANIFESTS_RAW)
      .map(([file, raw]) => ({ file, raw, m: JSON.parse(raw) as PackManifest }))
      .sort((a, b) => a.m.packId.localeCompare(b.m.packId));
    if (requested === 'latest') return all.slice(-1);
    return all.filter(({ m }) => requested === 'all' || m.packId === requested);
  }, [requested]);

  const [state, setState] = useState<
    { packId: string; seal: string; report: string; results: FileResult[]; m: PackManifest }[] | null
  >(null);

  useEffect(() => {
    (async () => {
      const out = [];
      for (const { raw, m } of manifests) {
        const seal = (await sha256Hex(raw)).slice(0, 12);
        const results = await verifyPack(m);
        out.push({ packId: m.packId, seal, results, m, report: buildReport(m, seal, results) });
      }
      setState(out);
    })();
  }, [manifests]);

  return (
    <div style={{ background: '#F6F1E7', minHeight: '100vh', padding: 24, color: '#1C1917', fontFamily: 'Courier Prime, monospace' }}>
      <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 800 }}>AI Studio Change-Pack Verifier</h1>
      <p style={{ fontSize: 13, maxWidth: 760 }}>
        Every verdict below is computed now, in this browser, from the project's real files. Paste the report back
        to your reviewer. If the model's own summary disagrees with this page, this page is right.
      </p>
      {manifests.length === 0 && (
        <p style={{ color: '#B91C1C', fontWeight: 700 }}>
          No manifest found for "{requested}". Expected file: src/dev/packs/{requested}.json
        </p>
      )}
      {!state && manifests.length > 0 && <p>Hashing files…</p>}
      {state?.map((s) => (
        <section key={s.packId} style={{ marginTop: 24, border: '2px solid #C5A059', borderRadius: 12, padding: 16, background: '#FAF7F0' }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>
            {s.packId} — {s.m.title}
          </h2>
          <p style={{ fontSize: 13 }}>
            Manifest seal: <strong>{s.seal}</strong> (must equal the seal printed in the prompt)
          </p>
          <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse', marginTop: 8 }}>
            <tbody>
              {s.results.map((r) => (
                <tr key={r.entry.path} style={{ borderTop: '1px solid #D6CEBE' }}>
                  <td style={{ padding: 4 }}>{r.entry.path}</td>
                  <td style={{ padding: 4 }}>{r.entry.action}</td>
                  <td style={{ padding: 4, color: COLORS[r.verdict], fontWeight: 700 }}>{r.verdict}</td>
                  <td style={{ padding: 4 }}>
                    {r.firstDivergentLines ? `differs from L${r.firstDivergentLines.from}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(s.report)}
            style={{ marginTop: 12, padding: '8px 14px', background: '#1C1917', color: '#fff', borderRadius: 8, fontWeight: 700 }}
          >
            Copy report
          </button>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 11, marginTop: 12, background: '#fff', padding: 12, borderRadius: 8 }}>
            {s.report}
          </pre>
        </section>
      ))}
    </div>
  );
}
```

### FILE 5/8 — `src/dev/packHash.ts` — MODE: FULL

```ts
/**
 * Shared hashing rules for AI Studio change packs.
 * MUST stay identical to tools/aistudio-pack/make_pack.py and scripts/verify-pack.mjs:
 *   1. CRLF / CR -> LF
 *   2. strip trailing whitespace at end of file
 *   3. append exactly one "\n"
 *   4. SHA-256 of the UTF-8 bytes, lowercase hex
 */
export function normalizeSource(text: string): string {
  return text.replace(/\r\n?/g, '\n').replace(/\s+$/, '') + '\n';
}

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(normalizeSource(text));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export interface PackFileEntry {
  path: string;                 // repo-relative, e.g. "src/App.tsx"
  action: 'create' | 'modify' | 'delete';
  baseSha256: string | null;    // hash before the pack (null for create)
  targetSha256: string | null;  // hash after the pack (null for delete)
  targetLines: number;
  /** first 10 hex chars of SHA-256 of each CHUNK_LINES-line block of the target (pinpoints where drift starts) */
  chunkHashes: string[];
}

export const CHUNK_LINES = 25;

export async function chunkHashes(text: string): Promise<string[]> {
  const lines = normalizeSource(text).split('\n');
  lines.pop(); // trailing "" after final newline
  const out: string[] = [];
  for (let i = 0; i < lines.length; i += CHUNK_LINES) {
    const block = lines.slice(i, i + CHUNK_LINES).join('\n');
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(block));
    out.push(
      Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 10)
    );
  }
  return out;
}

export function lineCount(text: string): number {
  return normalizeSource(text).split('\n').length - 1;
}

export interface PackManifest {
  packId: string;               // e.g. "PACK-01"
  title: string;
  baseCommit: string;           // git commit the pack was cut from
  createdAt: string;
  files: PackFileEntry[];
}

export type FileVerdict =
  | 'APPLIED'        // matches target hash
  | 'NOT_APPLIED'    // still matches base hash
  | 'DRIFT'          // matches neither (partial / wrong / hand-edited)
  | 'MISSING'        // should exist but does not
  | 'STILL_PRESENT'  // should be deleted but exists
  | 'DELETED_OK'
  | 'UNREADABLE';    // verifier cannot load this path in the preview

export interface FileResult {
  entry: PackFileEntry;
  verdict: FileVerdict;
  actualSha256: string | null;
  actualLines: number | null;
  /** first block whose hash differs from the target, e.g. lines 76-100 */
  firstDivergentLines: { from: number; to: number } | null;
}
```

### FILE 6/8 — `src/main.tsx` — MODE: FULL

```tsx
import React, { Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

// AI Studio change-pack verifier: dev preview only (?verify=PACK-01 or ?verify=all).
// import.meta.env.DEV is false in production builds, so the verifier and the raw
// source text it reads are never shipped to shafishifa.com.
const verifyParam = new URLSearchParams(window.location.search).get('verify');
const PackVerifier = import.meta.env.DEV ? lazy(() => import('./dev/PackVerifier')) : null;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      {PackVerifier && verifyParam ? (
        <Suspense fallback={<div style={{ padding: 24 }}>Loading verifier…</div>}>
          <PackVerifier requested={verifyParam} />
        </Suspense>
      ) : (
        <App />
      )}
    </ErrorBoundary>
  </React.StrictMode>
);
```

### FILE 7/8 — `src/vite-env.d.ts` — MODE: FULL

```ts
/// <reference types="vite/client" />
```

### FILE 8/8 — `docs/aistudio-packs/PACK-00.md` — MODE: FULL

```markdown
# PACK-00 — Install the change-pack verifier

Cut from commit `67d6384` → `209ddff` on 2026-11-29T21:26:03+00:00.
Net change: 6 files, +439 / −2 lines (computed by git).

| File | Action | Mode | +/− | Target SHA-256 (12) |
|---|---|---|---|---|
| .github/workflows/verify-packs.yml | create | FULL | +31/−0 | cc0180ea5372 |
| scripts/verify-pack.mjs | create | FULL | +106/−0 | a2301f1b401c |
| src/dev/PackVerifier.tsx | create | FULL | +212/−0 | bdf508aa42c3 |
| src/dev/packHash.ts | create | FULL | +75/−0 | ccfe4ded4a26 |
| src/main.tsx | modify | FULL | +14/−2 | eddac536668b |
| src/vite-env.d.ts | create | FULL | +1/−0 | 65996936fbb0 |

Real line-by-line net change: `node scripts/verify-pack.mjs PACK-00 --diff`, or the GitHub Action job summary. Verification: open the preview with `?verify=PACK-00`.
```

## REPORT CONTRACT (your final message, exactly this shape)
```
PACK PACK-00 — APPLIER SELF-REPORT (unverified until the verifier page is pasted below)
Files written as instructed: <list the FILE numbers you wrote, e.g. 1,2,3>
Files NOT written or only partly written: <list with the reason, or NONE>
PATCH blocks I could not locate: <file + block number, or NONE>
Edits I made that were NOT in this pack: <must be NONE; if not NONE, list every one>
Packages installed: <must be NONE>
Next step for the human: open the preview URL with ?verify=PACK-00 and paste the VERIFIER REPORT here.
Expected manifest seal: 1156d22ea588
```
Rules: no percentages, no "all good", no hash values, no summary of features. Only the facts above.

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
  ...import.meta.glob('/honeybee/**/*.{json,md,pem}', { query: '?raw', import: 'default' }),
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

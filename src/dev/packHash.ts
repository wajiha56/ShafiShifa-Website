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

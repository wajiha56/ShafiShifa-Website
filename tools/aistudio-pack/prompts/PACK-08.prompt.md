# AI STUDIO CHANGE PACK PACK-08 — Neon theme: remaining border colours

Manifest seal: **36be1ab7a225** · Base commit: `eab9696` · Files: 3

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
| 1 | src/dev/packs/PACK-08.json | create | FULL | manifest |
| 2 | src/theme/neon.css | modify | PATCH | +5/−0 |
| 3 | docs/aistudio-packs/PACK-08.md | create | FULL | changelog |

## FILES

### FILE 1/3 — `src/dev/packs/PACK-08.json` — MODE: FULL

```json
{
  "packId": "PACK-08",
  "title": "Neon theme: remaining border colours",
  "baseCommit": "eab9696",
  "targetCommit": "37cdf36",
  "createdAt": "2026-11-29T21:26:05+00:00",
  "files": [
    {"path":"src/theme/neon.css","action":"modify","baseSha256":"298adbe636cf0d66fc9e32771452a08bee7d17175a320e6d3b027203c793dee5","targetSha256":"ed0792d6da3fc041fbc36b98f1d860a7016e0c4d0ca38490ae826ef334d19a0b","targetLines":185,"chunkHashes":["bff865ed38","a8fae2c369","4754ad024d","c58d17f5c4","9840f88a23","aa2789407b","d2cef49c0c","decf2c6cf8"]},
    {"path":"docs/aistudio-packs/PACK-08.md","action":"create","baseSha256":null,"targetSha256":"1616d7a40427d4a91702287429245f8546e53dcf4b21c7da687bc92bc91aefe8","targetLines":10,"chunkHashes":["ef618ea8f6"]}
  ]
}
```

### FILE 2/3 — `src/theme/neon.css` — MODE: PATCH

Block 1/1:
```css
<<<<<<< SEARCH
[data-theme='neon'] .border-stone-200,
[data-theme='neon'] .border-stone-300,
[data-theme='neon'] .border-stone-300\/80 { border-color: var(--n-line); }
[data-theme='neon'] .border-amber-700\/30,
[data-theme='neon'] .border-amber-700\/35,
[data-theme='neon'] .border-amber-800,
[data-theme='neon'] .border-\[\#C5A059\] { border-color: rgba(255, 230, 0, 0.45); }
[data-theme='neon'] .border-emerald-300,
[data-theme='neon'] .border-emerald-800,
[data-theme='neon'] .border-emerald-800\/30,
[data-theme='neon'] .border-emerald-900 { border-color: rgba(57, 255, 20, 0.45); }
[data-theme='neon'] .border-red-200,
[data-theme='neon'] .border-red-900\/30 { border-color: rgba(255, 45, 85, 0.5); }
=======
[data-theme='neon'] .border-stone-200,
[data-theme='neon'] .border-stone-300,
[data-theme='neon'] .border-stone-300\/80 { border-color: var(--n-line); }
[data-theme='neon'] .border-amber-700\/25,
[data-theme='neon'] .border-amber-700\/30,
[data-theme='neon'] .border-amber-700\/35,
[data-theme='neon'] .border-amber-700\/40,
[data-theme='neon'] .border-amber-800,
[data-theme='neon'] .border-\[\#C5A059\] { border-color: rgba(255, 230, 0, 0.45); }
[data-theme='neon'] .border-emerald-300,
[data-theme='neon'] .border-emerald-800,
[data-theme='neon'] .border-emerald-800\/30,
[data-theme='neon'] .border-emerald-800\/40,
[data-theme='neon'] .border-emerald-800\/50,
[data-theme='neon'] .hover\:border-emerald-800\/50:hover,
[data-theme='neon'] .border-emerald-900 { border-color: rgba(57, 255, 20, 0.45); }
[data-theme='neon'] .border-red-200,
[data-theme='neon'] .border-red-900\/30 { border-color: rgba(255, 45, 85, 0.5); }
>>>>>>> REPLACE
```

### FILE 3/3 — `docs/aistudio-packs/PACK-08.md` — MODE: FULL

```markdown
# PACK-08 — Neon theme: remaining border colours

Cut from commit `eab9696` → `37cdf36` on 2026-11-29T21:26:05+00:00.
Net change: 1 files, +5 / −0 lines (computed by git).

| File | Action | Mode | +/− | Target SHA-256 (12) |
|---|---|---|---|---|
| src/theme/neon.css | modify | PATCH | +5/−0 | ed0792d6da3f |

Real line-by-line net change: `node scripts/verify-pack.mjs PACK-08 --diff`, or the GitHub Action job summary. Verification: open the preview with `?verify=PACK-08`.
```

## REPORT CONTRACT (your final message, exactly this shape)
```
PACK PACK-08 — APPLIER SELF-REPORT (unverified until the verifier page is pasted below)
Files written as instructed: <list the FILE numbers you wrote, e.g. 1,2,3>
Files NOT written or only partly written: <list with the reason, or NONE>
PATCH blocks I could not locate: <file + block number, or NONE>
Edits I made that were NOT in this pack: <must be NONE; if not NONE, list every one>
Packages installed: <must be NONE>
Next step for the human: open the preview URL with ?verify=PACK-08 and paste the VERIFIER REPORT here.
Expected manifest seal: 36be1ab7a225
```
Rules: no percentages, no "all good", no hash values, no summary of features. Only the facts above.

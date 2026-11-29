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

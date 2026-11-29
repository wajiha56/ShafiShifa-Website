# PACK-04 — Honeybee Lock: signed launch gate + doctor profile landing via Honeybee Code Studio

Cut from commit `e1b12b6` → `a50b6a6` on 2026-11-29T21:26:04+00:00.
Net change: 10 files, +536 / −17 lines (computed by git).

| File | Action | Mode | +/− | Target SHA-256 (12) |
|---|---|---|---|---|
| .github/workflows/honeybee-lock.yml | create | FULL | +21/−0 | c9c8165f7c95 |
| honeybee/README.md | create | FULL | +12/−0 | 1ab7953d8ae1 |
| server.ts | modify | PATCH | +4/−0 | 5bbc61b12edd |
| server/honeybeeLock.ts | create | FULL | +154/−0 | 6c669c1b95d7 |
| src/App.tsx | modify | PATCH | +50/−2 | 942560314b6f |
| src/components/HoneybeeLaunchBanner.tsx | create | FULL | +53/−0 | 28a02c929275 |
| src/components/TopVerifiedSpecialistsRadialHub.tsx | modify | PATCH | +54/−15 | d10e2c6e300e |
| src/dev/PackVerifier.tsx | modify | PATCH | +1/−0 | 322c4501fa85 |
| src/honeybee/protocol.ts | create | FULL | +103/−0 | 7f4c52d490a9 |
| src/honeybee/useHoneybee.ts | create | FULL | +84/−0 | 28c1a948cc85 |

Real line-by-line net change: `node scripts/verify-pack.mjs PACK-04 --diff`, or the GitHub Action job summary. Verification: open the preview with `?verify=PACK-04`.

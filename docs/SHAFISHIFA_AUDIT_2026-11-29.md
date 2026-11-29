# ShafiShifa: audit and upgrade report (29 Nov 2026)

Repo `wajiha56/ShafiShifa-Website`, branch `aistudio-packs`. Every fix ships as an AI Studio change pack (`tools/aistudio-pack/prompts/PACK-00…08`) with machine verification.
⭐ marks the recommended middle way where there is a choice.

## 1. Feasibility answers
| Request | Possible? | How it was done |
|---|---|---|
| Doctor profiles land only through Honeybee Code Studio | ✅ Yes, done (PACK-04) | Honeybee signs a certificate per doctor (Ed25519). ShafiShifa's server checks it and only then shows the doctor as "Honeybee Verified". |
| Lock the site until an official launch by Honeybee | ✅ Yes, done (PACK-04) | Signed `honeybee/launch-manifest.json` with mode `locked / soft-launch / live`. No key, an edited file, or an expired file means LOCKED. A GitHub Action rejects unsigned changes. |
| Honeybee side "to be generated later" | ✅ Ready | `tools/honeybee-lock/` has keygen / sign / verify, templates and SPEC.md. Honeybee only needs to call these from its portal later. |
| Premium Gazette look | ✅ Done (PACK-01, 05) | Tokens, gold cards, newsprint grain, crest. |
| Dark theme: 7 neon colours on black | ✅ Done (PACK-05, 08) | Red, orange, yellow, green, cyan, blue, violet (spectrum order). Remapped in one file (`src/theme/neon.css`), so no component rewrites. Remembers the choice and follows phone dark mode on the first visit. No flash on load. |
| Better icon | ✅ Done (PACK-05) | New crest: olive wreath, crossed Pehlwan *gurz*, crescent with a drop of shifa. SVG favicon and 192/512/maskable PNGs. Old PNGs kept as `logo-legacy-*`. |
| Light from above → prism → 7 neon rays, Shifa icon under the toggle | ✅ Done (PACK-06) | **Prism of Shifa**: the verse وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ (26:80) as the Source, descending light = **Spiritual**, the prism holding the crest = the body = **Physical**, 7 rays = the other 7 dimensions (1+1+7 = 9). Only light and text are used, with no depiction. The theme toggle sits above the crest in the sidebar. |
| Bilingual, fonts | ✅ Improved (PACK-02, 06, 07) | Language remembered, `<html lang>` set, Urdu labels in the prism and honeycomb, bigger Nastaliq at small sizes, no clipping, Amiri Quran for Uthmani text, tabular numbers. |
| Works on mobile and Chromebook | ✅ Improved (PACK-07) | Scrollable sidebar for 768px-tall Chromebook screens, narrower sidebar at 1024–1279px, hero stacks below 1280px, banner-aware offsets, drawer with Esc and scroll lock, safe areas, touch targets. |

## 2. Findings → fixes
| # | Finding | Severity | Fixed in |
|---|---|---|---|
| 1 | Sample doctors labelled "Verified · Sample" | High (misleading) | PACK-04: badge is "Sample" unless Honeybee-certified |
| 2 | Any visitor could "book" an invented doctor | High | PACK-04: booking only for certified doctors when the signed manifest allows it |
| 3 | Live site shell still dark/blue (`#010612`, `#0284c7`), "ShifaPharm" spelling | Medium | PACK-01 + redeploy |
| 4 | Generic PNG logo | Medium | PACK-05 crest |
| 5 | Dismissing the 1122 banner left a 40px gap | Low | PACK-07 `--banner-h` |
| 6 | Sidebar cut off on 1366×768 Chromebooks (no scroll) | Medium | PACK-07 |
| 7 | Hero 7/5 split cramped at 1024–1279px | Medium | PACK-07 |
| 8 | Language reset on every visit; `<html lang="en">` always | Medium | PACK-07 |
| 9 | Nastaliq at 10–12px unreadable, clipped in truncated boxes | Medium | PACK-07 |
| 10 | Mobile drawer: no Esc, page scrolls behind | Low | PACK-07 |
| 11 | 9 Pillars wheel instead of 9 Dimensions | Brief | PACK-02 honeycomb, PACK-06 prism (pillars kept as a tab) |
| 12 | 5-stage flow | Brief | PACK-01 6-stage |
| 13 | No proof of what AI Studio really changed | Process | PACK-00 verifier, CI, manifests |

## 3. Still open (needs you or later work)
1. **Full Urdu translation and full RTL layout.** Many strings are English-only. Options: A. translate everything and flip the whole layout to RTL. ⭐ **B. Move strings into a `src/i18n/ur.ts` dictionary section by section, and flip to RTL once coverage reaches 100%.** C. Keep mixed text.
2. **Honeybee keys.** Run `tools/honeybee-lock/keygen.mjs` on a secure Honeybee machine and commit only the public key. Until then the site stays LOCKED, which is safe.
3. **Make the "Honeybee Lock" Action required** on `main` (GitHub → Settings → Branches).
4. **Deployment must include the `honeybee/` folder** (or set `HONEYBEE_DIR` / `HONEYBEE_PUBLIC_KEY`).
5. `VITE_HONEYBEE_ONBOARDING_URL` and the shafipharm.com product URL pattern.
6. **Quran text review** (An-Nahl 16:68–69, Ash-Shu'ara 26:80) by a qualified person.
7. **Dimension names and ray mapping** are a proposal: red = Protection, orange = Nutrition, yellow = Environment, green = Rehab, cyan = Mind, blue = Community, violet = Family.
8. **Not yet done** from the manifest: department-specific card skins, kids characters (artwork needed), beehive wall for the 36 nodes, neighbour corridors, Gate splash port.
9. **Build not run here** (packages can't be installed in this workspace). The syntax of every file and the application of every pack were verified. Pack 00 in the AI Studio preview is the first real build test.

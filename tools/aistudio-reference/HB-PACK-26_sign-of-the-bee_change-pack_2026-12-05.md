# AI STUDIO CHANGE PACK HB-PACK-26 — Sign of the Bee + Prism & Hive move here from Shafi Shifa

Manifest seal: **8101e81ae313** · Base commit: `e31c442` · Files: 17

## WHY THIS PACK (context, read once)

The verse (Surah An-Nahl 16:68–69 beside the science) and the Prism & Hive picture of the 10 Dimensions of Health move from shafishifa.com to their own page here, `/sign-of-the-bee`, so Shafi Shifa stays focused on finding a doctor. The content is unchanged. Two older drafts are kept in `archive/shafishifa-moved/` and are not built.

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
| 1 | src/dev/packs/HB-PACK-26.json | create | FULL | manifest |
| 2 | archive/shafishifa-moved/NineDimensionsHoneycomb.tsx | create | FULL | +180/−0 |
| 3 | archive/shafishifa-moved/PrismOfShifa.tsx | create | FULL | +160/−0 |
| 4 | archive/shafishifa-moved/README.md | create | FULL | +11/−0 |
| 5 | public/sitemap.xml | modify | FULL | +1/−0 |
| 6 | src/App.tsx | modify | PATCH | +9/−1 |
| 7 | src/components/Footer.tsx | modify | PATCH | +1/−0 |
| 8 | src/components/beeSign/BeeSign.tsx | create | FULL | +175/−0 |
| 9 | src/components/beeSign/PrismHive.tsx | create | FULL | +228/−0 |
| 10 | src/components/beeSign/SignOfTheBeePage.tsx | create | FULL | +79/−0 |
| 11 | src/components/beeSign/TenDimensions.tsx | create | FULL | +136/−0 |
| 12 | src/components/beeSign/beeSign.css | create | FULL | +14/−0 |
| 13 | src/data/beeSign/beeSign.ts | create | FULL | +126/−0 |
| 14 | src/data/beeSign/nineDimensions.ts | create | FULL | +79/−0 |
| 15 | src/data/beeSign/ninePillars.legacy.ts | create | FULL | +25/−0 |
| 16 | src/data/beeSign/tenDimensions.ts | create | FULL | +54/−0 |
| 17 | docs/aistudio-packs/HB-PACK-26.md | create | FULL | changelog |

<details><summary>diff: public/sitemap.xml</summary>

```diff
--- a/public/sitemap.xml
+++ b/public/sitemap.xml
@@ -3,5 +3,6 @@
   <url><loc>https://www.honeybeecodestudio.com/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
   <url><loc>https://www.honeybeecodestudio.com/gateway/shafishifa</loc><priority>0.7</priority></url>
   <url><loc>https://www.honeybeecodestudio.com/shafi-farm</loc><priority>0.5</priority></url>
+  <url><loc>https://www.honeybeecodestudio.com/sign-of-the-bee</loc><priority>0.5</priority></url>
   <url><loc>https://www.honeybeecodestudio.com/privacy</loc><priority>0.2</priority></url>
 </urlset>
```
</details>

## FILES

### FILE 1/17 — `src/dev/packs/HB-PACK-26.json` — MODE: FULL

```json
{
  "packId": "HB-PACK-26",
  "title": "Sign of the Bee + Prism & Hive move here from Shafi Shifa",
  "baseCommit": "e31c442",
  "targetCommit": "a86c452",
  "createdAt": "2026-12-05T13:41:37+00:00",
  "files": [
    {"path":"archive/shafishifa-moved/NineDimensionsHoneycomb.tsx","action":"create","baseSha256":null,"targetSha256":"471b2bbda6625cad6a0ed826cd16fe1cec7007b764d3423b7d13d17dbd4a9241","targetLines":180,"chunkHashes":["85ccaf2df2","3c006b6482","3b7ae8bf7e","72104badc2","8dc8aa9465","29905f05ff","11308a89ab","190e47262b"]},
    {"path":"archive/shafishifa-moved/PrismOfShifa.tsx","action":"create","baseSha256":null,"targetSha256":"a2acf97b10d5a40356a67ff129a60086bf14b83c2860a48d610a9ab7de615d58","targetLines":160,"chunkHashes":["f58eeefe2c","0a7de8ebb9","9e35d1e3ac","215dc05d0b","9953349d43","c2b9ccd0fb","e6ea4a4374"]},
    {"path":"archive/shafishifa-moved/README.md","action":"create","baseSha256":null,"targetSha256":"abe450ed47ccb63f26dc2a6460eeba9121d88f08a659352524ae2d2d04c6b283","targetLines":11,"chunkHashes":["8fa25e6a85"]},
    {"path":"public/sitemap.xml","action":"modify","baseSha256":"a141a382c2f4eab2dfae0c003b0147d2dc9afdd162534b50c9a018fbed374bee","targetSha256":"0721f367696fbe6d9b38a2cc39322ab34c286926790f7049ab014f19a47db82f","targetLines":8,"chunkHashes":["de249f2c2a"]},
    {"path":"src/App.tsx","action":"modify","baseSha256":"5e4a4c7d95bf2dfbffa9511450cb65face4d7d6b79286951e16101537425b6ac","targetSha256":"6b1f4e34fff47ea6450f30f5fa055a049e45b47aaa236458b1ad594ce4b1409d","targetLines":190,"chunkHashes":["e1d840b252","b6346b9777","e1610e4e76","2d69361b3f","140edf0a15","6b6feee4c3","3fa9c2f748","9ee523be1a"]},
    {"path":"src/components/Footer.tsx","action":"modify","baseSha256":"166b6f220e81cc5cfc75e3d5106bf7b9ac3a384ad95292d22258a4218e740ac9","targetSha256":"5de3e35b73113e98b40071980abd666d23bd30df8b01065d5df65be3712d7bb6","targetLines":410,"chunkHashes":["073c76fcb7","c7f184685e","4409734e31","b02be3a6f6","95188c0520","3b11a1c617","d8e45dd133","f9cfdad33d","dcb34a0ed8","9a4ac88c58","a5fbcaa4fd","e09ad3d1b8","bd119e41c9","526ba95154","b2f5d50e78","a86151d042","2c93d1a685"]},
    {"path":"src/components/beeSign/BeeSign.tsx","action":"create","baseSha256":null,"targetSha256":"8995bad2bfbae28e60465e271c53802602dfea5f9350a4bc7a38569183e216f5","targetLines":175,"chunkHashes":["0afefbdadb","5bc562ebc6","917839c228","57ae4f2a8b","d71f618c5b","ac1e156781","480f658e3a"]},
    {"path":"src/components/beeSign/PrismHive.tsx","action":"create","baseSha256":null,"targetSha256":"3ad86b6f4de5730e54960ac72a21786fac2de1d8086ecaed7759f51bd50b3c96","targetLines":228,"chunkHashes":["e5cc788c3a","0531594e85","666887b3fd","125f7e0b1f","85fc322297","3b71093c9a","e1a8fe56bf","116fea8477","eac60b26ee","cc35a39a03"]},
    {"path":"src/components/beeSign/SignOfTheBeePage.tsx","action":"create","baseSha256":null,"targetSha256":"968b01a49ca5e99f4bcae1bc27d0424b90d07341f43c7e82dab0ca85a90253ac","targetLines":79,"chunkHashes":["ef4aa40d8e","c21d54ad44","6fe791f4b2","f26fd12ee8"]},
    {"path":"src/components/beeSign/TenDimensions.tsx","action":"create","baseSha256":null,"targetSha256":"500ce5c6300c441d5e406e1c4cdc83c73a55417de8531b331784f19484c1ed8a","targetLines":136,"chunkHashes":["be7db58e10","a13500b4c6","d8976be8fe","b6c0fa0ce4","99ea4897c6","28e20cc4ef"]},
    {"path":"src/components/beeSign/beeSign.css","action":"create","baseSha256":null,"targetSha256":"6d51f5789417798ac5d7b6fdbba7383821dfde59da56243489f81f389e83b52a","targetLines":14,"chunkHashes":["6f9f8fe804"]},
    {"path":"src/data/beeSign/beeSign.ts","action":"create","baseSha256":null,"targetSha256":"7d261f47d3a318f796218d1dc9d14244d02a1a685f99d3c375faed50aacdae17","targetLines":126,"chunkHashes":["d280980686","00e1ff8c84","9df962506f","a403a2ef5d","4ab4c5a2af","df3982fd61"]},
    {"path":"src/data/beeSign/nineDimensions.ts","action":"create","baseSha256":null,"targetSha256":"cfe352d24d676f9c3cb1b2405478200740800c28394b59fe3489c440a2dacfe3","targetLines":79,"chunkHashes":["2ea4f3bd50","4f59f84327","d63bf5a611","ed8cf8f656"]},
    {"path":"src/data/beeSign/ninePillars.legacy.ts","action":"create","baseSha256":null,"targetSha256":"e062a479afe72690ac562842abc758a081a3aec275498d0834365aab4e12c689","targetLines":25,"chunkHashes":["7f778d1737"]},
    {"path":"src/data/beeSign/tenDimensions.ts","action":"create","baseSha256":null,"targetSha256":"0a4c9adf74f92308dbcecb7c134252de1220d30c67af4a45b28af0eaafecfd4a","targetLines":54,"chunkHashes":["0b1f4405b7","e6551bccfc","969fb41d93"]},
    {"path":"docs/aistudio-packs/HB-PACK-26.md","action":"create","baseSha256":null,"targetSha256":"1a0ea286886aaa5c5e56efeb976ab15d4793ae91628d764939ddbb5c5d2357b8","targetLines":26,"chunkHashes":["2e8e910ef9","320bcf378c"]}
  ]
}
```

### FILE 2/17 — `archive/shafishifa-moved/NineDimensionsHoneycomb.tsx` — MODE: FULL

```tsx
import React, { useState } from 'react';
import { NINE_DIMENSIONS, AN_NAHL, TRADITIONAL_WISDOM_NOTE } from '../data/nineDimensions';
import { NINE_PILLARS } from '../data/ninePillars.legacy';
import { PrismOfShifa } from './PrismOfShifa';

interface Props {
  lang: 'en' | 'ur';
  onExplore: (gatewayTarget: string) => void;
}

// Pointy-top hexagons in a 3-3-3 offset honeycomb (middle row shifted half a cell).
const R = 46;
const W = Math.sqrt(3) * R;
const PAD = 6;

function hexPoints(cx: number, cy: number, r: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = ((60 * i - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
}

function cellCenter(index: number) {
  const row = Math.floor(index / 3);
  const col = index % 3;
  const offset = row === 1 ? W / 2 : 0;
  return { x: PAD + W / 2 + col * W + offset, y: PAD + R + row * 1.5 * R };
}

const VIEW_W = PAD * 2 + W * 3.5;
const VIEW_H = PAD * 2 + R * 2 + 1.5 * R * 2;

export const NineDimensionsHoneycomb: React.FC<Props> = ({ lang, onExplore }) => {
  // Views: Prism of Shifa (default) · Honeycomb · Classic 9 Pillars. None is discarded.
  const [view, setView] = useState<'prism' | 'honeycomb' | 'legacy'>('prism');
  const [active, setActive] = useState(0);
  const dim = NINE_DIMENSIONS[active];
  const legacy = NINE_PILLARS.find((p) => p.id === dim.legacyPillarId);

  return (
    <div className="w-full flex flex-col items-center space-y-4">
      <div className="text-center space-y-1">
        <div className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          Honeybee Framework · Surah An-Nahl
        </div>
        <h2 className="font-gazette text-xl font-bold text-stone-900">
          {lang === 'ur' ? 'صحت کی 9 جہتیں' : '9 Dimensions of Health'}
        </h2>
        {view !== 'prism' && (
          <p className="text-lg text-emerald-900" dir="rtl" lang="ar" style={{ fontFamily: "'Amiri Quran', 'Amiri', serif" }}>
            {AN_NAHL.keyPhrase}
            <span className="text-xs text-stone-600 font-courier mx-2" dir="ltr">({AN_NAHL.keyPhraseRef})</span>
          </p>
        )}
      </div>

      {/* View toggle: honeycomb (new) and the classic 9 Pillars wheel (kept, never discarded) */}
      <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg" role="tablist" aria-label="Framework view">
        {(['prism', 'honeycomb', 'legacy'] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
              view === v ? 'bg-white text-stone-950 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {v === 'prism'
              ? lang === 'ur' ? 'منشورِ شفا' : 'Prism of Shifa'
              : v === 'honeycomb'
                ? lang === 'ur' ? 'شہد کا چھتا' : 'Honeycomb'
                : lang === 'ur' ? 'کلاسک 9 ستون' : 'Classic 9 Pillars'}
          </button>
        ))}
      </div>

      {view === 'prism' ? (
        <PrismOfShifa
          lang={lang}
          activeId={dim.id}
          onSelect={(id) => setActive(Math.max(0, NINE_DIMENSIONS.findIndex((d) => d.id === id)))}
        />
      ) : view === 'honeycomb' ? (
        <svg
          viewBox={`0 0 ${VIEW_W.toFixed(1)} ${VIEW_H.toFixed(1)}`}
          className="w-full max-w-[340px] h-auto select-none"
          role="group"
          aria-label="9 Dimensions of Health honeycomb"
        >
          {NINE_DIMENSIONS.map((d, i) => {
            const { x, y } = cellCenter(i);
            const isActive = i === active;
            return (
              <g
                key={d.id}
                role="button"
                tabIndex={0}
                aria-label={`${d.titleEn} / ${d.titleUr}`}
                aria-pressed={isActive}
                onClick={() => setActive(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActive(i);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <polygon
                  points={hexPoints(x, y, R - 2)}
                  fill={isActive ? d.color : '#FAF7F0'}
                  stroke={isActive ? '#996515' : '#C5A059'}
                  strokeWidth={isActive ? 2.5 : 1.5}
                />
                <text x={x} y={y - 8} textAnchor="middle" className="font-courier" fontSize="12" fontWeight="700" fill={isActive ? '#FFFFFF' : '#14532D'}>
                  {String(d.id).padStart(2, '0')}
                </text>
                <text
                  x={x}
                  y={y + 10}
                  textAnchor="middle"
                  fontSize={lang === 'ur' ? 11 : 9.5}
                  fontWeight="600"
                  fill={isActive ? '#FFFFFF' : '#292524'}
                  style={lang === 'ur' ? { fontFamily: "'Noto Nastaliq Urdu', serif" } : undefined}
                >
                  {lang === 'ur' ? d.shortUr : d.shortEn}
                </text>
              </g>
            );
          })}
        </svg>
      ) : (
        <ol className="w-full max-w-[340px] grid grid-cols-1 gap-1.5 text-xs">
          {NINE_PILLARS.map((p) => (
            <li key={p.id} className="flex items-center gap-2 rounded-lg border border-stone-200 bg-[#FAF7F0] px-3 py-2">
              <span className="font-courier font-bold text-emerald-900">{String(p.id).padStart(2, '0')}</span>
              <span className="font-semibold text-stone-900">{p.titleEn}</span>
              <span className="font-urdu text-emerald-900 ms-auto" dir="rtl">{p.titleUr}</span>
            </li>
          ))}
        </ol>
      )}

      {/* Active dimension: wisdom layer + clinical layer */}
      <div className="w-full gold-card p-4 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-courier font-bold text-emerald-900">
            Dimension {String(dim.id).padStart(2, '0')} of 09
          </span>
          <button
            type="button"
            onClick={() => onExplore(dim.gatewayTarget)}
            className="text-xs font-semibold text-amber-800 hover:underline"
          >
            Explore Service →
          </button>
        </div>
        <div className="font-gazette font-bold text-base text-stone-900">{dim.titleEn}</div>
        <div className="font-urdu text-sm text-emerald-900" dir="rtl">{dim.titleUr}</div>
        <p className="text-xs text-stone-700 leading-relaxed">
          <span className="font-semibold text-amber-900">Wisdom: </span>
          {dim.wisdomEn}
        </p>
        <p className="text-xs text-stone-600 leading-relaxed">
          <span className="font-semibold text-emerald-900">Clinical: </span>
          {dim.clinicalEn}
        </p>
        {legacy && (
          <p className="text-[11px] text-stone-500">
            Formerly Pillar {String(legacy.id).padStart(2, '0')}: {legacy.titleEn}
          </p>
        )}
        <p className="text-xs text-stone-600 italic pt-1 border-t border-stone-200">{TRADITIONAL_WISDOM_NOTE}</p>
      </div>
    </div>
  );
};
```

### FILE 3/17 — `archive/shafishifa-moved/PrismOfShifa.tsx` — MODE: FULL

```tsx
import React from 'react';
import { NINE_DIMENSIONS, PRISM_LAYOUT, SOURCE_VERSE } from '../data/nineDimensions';
import { NEON_SPECTRUM } from '../theme/useTheme';
import { ShafiShifaCrest } from './ShafiShifaCrest';

/**
 * Prism of Shifa: light descends from the Source, passes through the prism (the body)
 * and breaks into 7 neon rays, one per dimension. 9 dimensions = beam + prism + 7 rays.
 * Pure SVG + CSS animation; static when the user prefers reduced motion.
 */

const W = 360;
const H = 440;
const APEX = { x: 180, y: 140 };
const BASE_L = { x: 120, y: 246 };
const BASE_R = { x: 240, y: 246 };
const RAY_EXIT_Y = 246;

const NODES = PRISM_LAYOUT.rays.map((_, i) => ({
  x: 30 + i * 50,
  y: 392 - (i - 3) * (i - 3) * 6,
  exitX: 147 + i * 11,
}));

const dim = (id: number) => NINE_DIMENSIONS.find((d) => d.id === id)!;

interface Props {
  lang: 'en' | 'ur';
  activeId: number;
  onSelect: (dimensionId: number) => void;
}

export const PrismOfShifa: React.FC<Props> = ({ lang, activeId, onSelect }) => {
  const keySelect = (id: number) => (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(id);
    }
  };
  const label = (id: number) => (lang === 'ur' ? dim(id).shortUr : dim(id).shortEn);
  const beamActive = activeId === PRISM_LAYOUT.beam;
  const prismActive = activeId === PRISM_LAYOUT.prism;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="prism-of-shifa w-full max-w-[380px] h-auto select-none" role="group" aria-label="Prism of Shifa: 9 Dimensions of Health">
      <style>{`
        .prism-of-shifa .beam-flow { stroke-dasharray: 6 9; animation: pos-beam 1.6s linear infinite; }
        .prism-of-shifa .ray { stroke-dasharray: 1; stroke-dashoffset: 1; animation: pos-ray 0.9s ease-out forwards; }
        .prism-of-shifa .ray-pulse { animation: pos-pulse 3.2s ease-in-out infinite; }
        .prism-of-shifa .hit { cursor: pointer; outline: none; }
        .prism-of-shifa .hit:focus-visible .focus-ring { stroke: currentColor; stroke-width: 2; }
        @keyframes pos-beam { to { stroke-dashoffset: -30; } }
        @keyframes pos-ray { to { stroke-dashoffset: 0; } }
        @keyframes pos-pulse { 0%,100% { opacity: .55; } 50% { opacity: 1; } }
        [data-theme='neon'] .prism-of-shifa .glow { filter: url(#pos-glow); }
        @media (prefers-reduced-motion: reduce) {
          .prism-of-shifa .beam-flow, .prism-of-shifa .ray, .prism-of-shifa .ray-pulse { animation: none; stroke-dashoffset: 0; opacity: 1; }
        }
      `}</style>
      <defs>
        <filter id="pos-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="pos-beam-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--pos-light, #C5A059)" stopOpacity="0.3" />
          <stop offset="1" stopColor="var(--pos-light, #C5A059)" stopOpacity="1" />
        </linearGradient>
        <linearGradient id="pos-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" style={{ stopOpacity: 'var(--pos-glass-hi, 0.55)' }} />
          <stop offset="1" stopColor="#FFFFFF" style={{ stopOpacity: 'var(--pos-glass-lo, 0.08)' }} />
        </linearGradient>
      </defs>

      {/* Source: verse, not an image */}
      <text x={W / 2} y="24" textAnchor="middle" fontSize="19" fill="var(--pos-text, #14532D)" style={{ fontFamily: "'Amiri Quran','Amiri',serif" }} direction="rtl">
        {SOURCE_VERSE.text}
      </text>
      <text x={W / 2} y="41" textAnchor="middle" fontSize="9" fill="var(--pos-muted, #57534E)" className="font-courier">
        {SOURCE_VERSE.ref}
      </text>
      <text x={W / 2} y="55" textAnchor="middle" fontSize={lang === 'ur' ? 11 : 9.5} fill="var(--pos-muted, #57534E)" style={lang === 'ur' ? { fontFamily: "'Noto Nastaliq Urdu',serif" } : undefined}>
        {lang === 'ur' ? SOURCE_VERSE.captionUr : SOURCE_VERSE.captionEn}
      </text>

      {/* Descending light = Spiritual dimension */}
      <g className="hit" role="button" tabIndex={0} aria-pressed={beamActive} aria-label={`${dim(PRISM_LAYOUT.beam).titleEn} / ${dim(PRISM_LAYOUT.beam).titleUr}`} onClick={() => onSelect(PRISM_LAYOUT.beam)} onKeyDown={keySelect(PRISM_LAYOUT.beam)}>
        <rect x={APEX.x - 22} y="62" width="44" height={APEX.y - 62} fill="transparent" />
        <line x1={APEX.x} y1="64" x2={APEX.x} y2={APEX.y + 4} stroke="url(#pos-beam-grad)" strokeWidth={beamActive ? 9 : 6} strokeLinecap="round" className="glow" />
        <line x1={APEX.x} y1="64" x2={APEX.x} y2={APEX.y + 4} stroke="var(--pos-light, #C5A059)" strokeWidth="2" className="beam-flow" />
        <text x={APEX.x + 16} y="104" fontSize="10" fontWeight="700" fill="var(--pos-text, #14532D)">
          04 · {label(PRISM_LAYOUT.beam)}
        </text>
      </g>

      {/* Rays (drawn before the prism so they appear to leave its base) */}
      {PRISM_LAYOUT.rays.map((id, i) => {
        const n = NODES[i];
        const color = NEON_SPECTRUM[i].hex;
        const on = activeId === id;
        return (
          <g key={`ray-${id}`}>
            <line
              x1={n.exitX}
              y1={RAY_EXIT_Y - 6}
              x2={n.x}
              y2={n.y}
              pathLength={1}
              stroke={color}
              strokeWidth={on ? 4.5 : 2.6}
              strokeLinecap="round"
              className="ray glow"
              style={{ animationDelay: `${0.25 + i * 0.12}s` }}
            />
            <line x1={n.exitX} y1={RAY_EXIT_Y - 6} x2={n.x} y2={n.y} stroke={color} strokeWidth="7" strokeOpacity="0.12" className="ray-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
          </g>
        );
      })}

      {/* Prism = the body = Physical dimension, holding the Shifa crest */}
      <g className="hit" role="button" tabIndex={0} aria-pressed={prismActive} aria-label={`${dim(PRISM_LAYOUT.prism).titleEn} / ${dim(PRISM_LAYOUT.prism).titleUr}`} onClick={() => onSelect(PRISM_LAYOUT.prism)} onKeyDown={keySelect(PRISM_LAYOUT.prism)}>
        <polygon
          points={`${APEX.x},${APEX.y} ${BASE_R.x},${BASE_R.y} ${BASE_L.x},${BASE_L.y}`}
          fill="url(#pos-glass)"
          stroke="var(--pos-prism, #C5A059)"
          strokeWidth={prismActive ? 3.5 : 2}
          strokeLinejoin="round"
          className="glow focus-ring"
        />
        <g transform={`translate(${APEX.x - 24} ${BASE_L.y - 66})`}>
          <ShafiShifaCrest size={48} title="Shafi Shifa" />
        </g>
        <text x={BASE_L.x - 6} y={BASE_L.y - 30} textAnchor="end" fontSize="10" fontWeight="700" fill="var(--pos-text, #14532D)">
          01 · {label(PRISM_LAYOUT.prism)}
        </text>
      </g>

      {/* 7 ray nodes */}
      {PRISM_LAYOUT.rays.map((id, i) => {
        const n = NODES[i];
        const color = NEON_SPECTRUM[i].hex;
        const on = activeId === id;
        return (
          <g key={`node-${id}`} className="hit" role="button" tabIndex={0} aria-pressed={on} aria-label={`${dim(id).titleEn} / ${dim(id).titleUr}`} onClick={() => onSelect(id)} onKeyDown={keySelect(id)}>
            <circle cx={n.x} cy={n.y} r={on ? 19 : 16} fill={on ? color : 'var(--pos-node, #FAF7F0)'} stroke={color} strokeWidth="2.5" className="glow focus-ring" />
            <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11" fontWeight="800" className="font-courier" fill={on ? '#000000' : 'var(--pos-text, #14532D)'}>
              {String(id).padStart(2, '0')}
            </text>
            <text x={n.x} y={n.y + 33} textAnchor="middle" fontSize={lang === 'ur' ? 11 : 8.8} fontWeight="600" fill="var(--pos-text-2, #292524)" style={lang === 'ur' ? { fontFamily: "'Noto Nastaliq Urdu',serif" } : undefined}>
              {label(id)}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
```

### FILE 4/17 — `archive/shafishifa-moved/README.md` — MODE: FULL

```markdown
# Moved from Shafi Shifa (5 Dec 2026)

Two earlier drafts of the Dimensions-of-Health picture. Shafi Shifa no longer showed them; they are kept here
so nothing is lost. They are not built into the site.

- `NineDimensionsHoneycomb.tsx`: the 9 Dimensions as a 3-3-3 honeycomb (An-Nahl), with the classic 9 Pillars
- `PrismOfShifa.tsx`: light through a prism into 7 neon rays (9 = beam + prism + 7 rays)

The current version, Prism & Hive with 10 dimensions, is live at `/sign-of-the-bee`
(`src/components/beeSign/`, data in `src/data/beeSign/`). To revive a draft, copy it into
`src/components/beeSign/` and point its imports at `../../data/beeSign/`.
```

### FILE 5/17 — `public/sitemap.xml` — MODE: FULL

```
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://www.honeybeecodestudio.com/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>https://www.honeybeecodestudio.com/gateway/shafishifa</loc><priority>0.7</priority></url>
  <url><loc>https://www.honeybeecodestudio.com/shafi-farm</loc><priority>0.5</priority></url>
  <url><loc>https://www.honeybeecodestudio.com/sign-of-the-bee</loc><priority>0.5</priority></url>
  <url><loc>https://www.honeybeecodestudio.com/privacy</loc><priority>0.2</priority></url>
</urlset>
```

### FILE 6/17 — `src/App.tsx` — MODE: PATCH

Block 1/3:
```tsx
<<<<<<< SEARCH
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
=======
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
>>>>>>> REPLACE
```

Block 2/3:
```tsx
<<<<<<< SEARCH
import { PACKAGE_PRESETS, scrollToQuoteForm } from './lib/scrollToQuote';
import WhatsAppFloat from './components/WhatsAppFloat';
import QuranicTaxonomy from './components/QuranicTaxonomy';

// One clear title per page (browser tab, bookmarks, search results).
const PAGE_TITLES: Record<string, string> = {
=======
import { PACKAGE_PRESETS, scrollToQuoteForm } from './lib/scrollToQuote';
import WhatsAppFloat from './components/WhatsAppFloat';
import QuranicTaxonomy from './components/QuranicTaxonomy';

// The verse and hive sections moved from Shafi Shifa (5 Dec 2026); loaded only on their own page.
const SignOfTheBeePage = lazy(() => import('./components/beeSign/SignOfTheBeePage'));

// One clear title per page (browser tab, bookmarks, search results).
const PAGE_TITLES: Record<string, string> = {
>>>>>>> REPLACE
```

Block 3/3:
```tsx
<<<<<<< SEARCH
          <Route path="/onboarding" element={<OnboardingRoute />} />
          <Route path="/doctor/:id" element={<ShafishifaLookbook />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/taxonomy" element={
            <div className="pt-16">
              <QuranicTaxonomy />
=======
          <Route path="/onboarding" element={<OnboardingRoute />} />
          <Route path="/doctor/:id" element={<ShafishifaLookbook />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/sign-of-the-bee" element={
            <Suspense fallback={<div className="min-h-dvh bg-[#F6F1E7]" />}>
              <SignOfTheBeePage />
            </Suspense>
          } />
          <Route path="/taxonomy" element={
            <div className="pt-16">
              <QuranicTaxonomy />
>>>>>>> REPLACE
```

### FILE 7/17 — `src/components/Footer.tsx` — MODE: PATCH

Block 1/1:
```tsx
<<<<<<< SEARCH
          </p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <a href="/taxonomy" className="text-xs font-sans tracking-widest text-amber-400 hover:text-white uppercase transition-colors">Qur&apos;anic Taxonomy</a>
            <a href="/privacy" className="text-xs font-sans tracking-widest text-gray-400 hover:text-amber-300 uppercase transition-colors">{t('footPrivacy')}</a>
            <a href="/gateway/status" className="text-xs font-sans tracking-widest text-gray-400 hover:text-amber-300 uppercase transition-colors">{t('footStatus')}</a>
          </div>
=======
          </p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <a href="/taxonomy" className="text-xs font-sans tracking-widest text-amber-400 hover:text-white uppercase transition-colors">Qur&apos;anic Taxonomy</a>
            <a href="/sign-of-the-bee" className="text-xs font-sans tracking-widest text-amber-400 hover:text-white uppercase transition-colors">Sign of the Bee</a>
            <a href="/privacy" className="text-xs font-sans tracking-widest text-gray-400 hover:text-amber-300 uppercase transition-colors">{t('footPrivacy')}</a>
            <a href="/gateway/status" className="text-xs font-sans tracking-widest text-gray-400 hover:text-amber-300 uppercase transition-colors">{t('footStatus')}</a>
          </div>
>>>>>>> REPLACE
```

### FILE 8/17 — `src/components/beeSign/BeeSign.tsx` — MODE: FULL

```tsx
import React from 'react';
// The 7 spectrum colours of the Shafi Shifa neon theme, kept here so this section stands alone.
const NEON_SPECTRUM = [
  { key: 'red', hex: '#FF2D55' },
  { key: 'orange', hex: '#FF9F0A' },
  { key: 'yellow', hex: '#FFE600' },
  { key: 'green', hex: '#39FF14' },
  { key: 'cyan', hex: '#00F0FF' },
  { key: 'blue', hex: '#3D7BFF' },
  { key: 'violet', hex: '#BF5AF2' },
] as const;
import {
  VERSE_68,
  VERSE_69,
  VERSE_EN,
  BEE_LINKS,
  TIER_LABEL,
  HONEY_SAFETY,
  LIGHT_AND_DARK,
  ANGLES,
  ANGLE_CAVEAT,
  type Tier,
} from '../../data/beeSign/beeSign';

/**
 * The Hive Prism mark: a hexagon drawn from six triangles. White light enters one face and leaves through
 * the face set 60° away, the way six-sided ice crystals make the 22° halo, and splits into seven colours.
 * Pointy-top hexagon; light enters the left face and leaves the lower-right face.
 */
export const HivePrismMark: React.FC<{ size?: number; className?: string }> = ({ size = 120, className }) => {
  const c = 60;
  const r = 34;
  const pt = (deg: number, rad = r) => {
    const a = (deg * Math.PI) / 180;
    return { x: c + rad * Math.cos(a), y: c + rad * Math.sin(a) };
  };
  const verts = [-90, -30, 30, 90, 150, 210].map((d) => pt(d));
  const apothem = r * Math.cos(Math.PI / 6);
  const inP = pt(180, apothem);
  const outP = pt(30 + 30, apothem); // midpoint of the lower-right face (between 30° and 90°)
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
      <line x1="0" y1={inP.y} x2={inP.x} y2={inP.y} stroke="#C5A059" strokeWidth="2" strokeLinecap="round" />
      <line x1={inP.x} y1={inP.y} x2={outP.x} y2={outP.y} stroke="#C5A059" strokeOpacity="0.55" strokeWidth="1.5" />
      {NEON_SPECTRUM.map((s, i) => {
        const a = ((40 + i * 6) * Math.PI) / 180;
        return (
          <line
            key={s.key}
            x1={outP.x}
            y1={outP.y}
            x2={outP.x + 34 * Math.cos(a)}
            y2={outP.y + 34 * Math.sin(a)}
            stroke={s.hex}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        );
      })}
      {verts.map((v, i) => (
        <line key={i} x1={c} y1={c} x2={v.x} y2={v.y} stroke="#C5A059" strokeOpacity="0.35" strokeWidth="1" />
      ))}
      <polygon
        points={verts.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ')}
        fill="none"
        stroke="#C5A059"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const TIER_STYLE: Record<Tier, string> = {
  T1: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  T2: 'bg-sky-100 text-sky-900 border-sky-300',
  T3: 'bg-stone-100 text-stone-700 border-stone-300',
};

/**
 * "The Sign of the Bee": An-Nahl 16:68–69 beside what science observes, with every link tiered,
 * a light-and-dark card, the two angles that tie comb to ice and diamond, and the honey safety note.
 */
export const BeeSign: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';
  return (
    <section id="bee-sign" className="max-w-[1280px] mx-auto px-4 sm:px-8" aria-labelledby="bee-sign-title">
      <div className="rounded-2xl border border-stone-300 bg-white p-6 sm:p-10 shadow-sm space-y-8" dir={ur ? 'rtl' : 'ltr'}>
        <header className="flex flex-col sm:flex-row sm:items-center gap-6">
          <HivePrismMark size={104} className="shrink-0" />
          <div className="space-y-2 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
              {ur ? 'سورۃ النحل 16:68–69' : 'Surah An-Nahl 16:68–69'}
            </p>
            <h2 id="bee-sign-title" className={`font-gazette text-3xl sm:text-4xl font-bold text-stone-900 leading-tight${uf}`}>
              {ur ? 'شہد کی مکھی کی نشانی' : 'The Sign of the Bee'}
            </h2>
            <p className={`text-sm text-stone-600 leading-relaxed max-w-2xl${uf}`}>
              {ur
                ? 'آیات سادہ، دیکھی جا سکنے والی باتیں بیان کرتی ہیں اور غور کی دعوت دیتی ہیں۔ یہاں سائنس ان باتوں کی وضاحت کرتی ہے؛ ہم یہ دعویٰ نہیں کرتے کہ آیات سائنس کی پیش گوئی ہیں۔'
                : 'The verses describe plain, observable things and end by asking us to reflect. Here, science illustrates what the verses mention. We do not claim the verses predict science.'}
            </p>
          </div>
        </header>

        <figure className="rounded-xl bg-stone-50 border border-stone-200 p-5 space-y-3">
          <p dir="rtl" className="text-xl sm:text-2xl leading-loose text-emerald-900" style={{ fontFamily: "'Amiri Quran','Amiri',serif" }}>
            {VERSE_68} ﴿٦٨﴾ {VERSE_69} ﴿٦٩﴾
          </p>
          <figcaption dir="ltr" className="text-sm text-stone-600 italic leading-relaxed">{VERSE_EN}</figcaption>
        </figure>

        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3 text-xs">
            {(Object.keys(TIER_LABEL) as Tier[]).map((t) => (
              <span key={t} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-semibold ${TIER_STYLE[t]}`}>
                {t} · <span className={uf}>{ur ? TIER_LABEL[t].ur : TIER_LABEL[t].en}</span>
              </span>
            ))}
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="bee-links">
            {BEE_LINKS.map((l) => (
              <li key={l.translit} className="rounded-xl border border-stone-200 p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <p dir="rtl" className="text-xl text-emerald-900" style={{ fontFamily: "'Amiri Quran','Amiri',serif" }}>
                    {l.phrase}
                  </p>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-bold ${TIER_STYLE[l.tier]}`}>
                    {l.tier}
                    {l.tierNoteEn && !ur ? <span className="font-normal"> · {l.tierNoteEn}</span> : null}
                  </span>
                </div>
                <p dir="ltr" className="text-xs text-stone-500">
                  <span className="font-semibold text-stone-700">{l.translit}</span> · {l.meaningEn}
                </p>
                <p className={`text-sm text-stone-800 leading-relaxed${uf}`}>{ur ? l.scienceUr : l.scienceEn}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl p-5 bg-amber-50 border border-amber-200">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-800 mb-2">{ur ? 'باہر روشنی' : 'Light outside'}</p>
            <p className={`text-sm text-stone-800 leading-relaxed${uf}`}>{ur ? LIGHT_AND_DARK.outsideUr : LIGHT_AND_DARK.outsideEn}</p>
          </div>
          <div className="rounded-xl p-5 bg-stone-900 border border-stone-700">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-300 mb-2">{ur ? 'اندر اندھیرا' : 'Darkness inside'}</p>
            <p className={`text-sm text-stone-100 leading-relaxed${uf}`}>{ur ? LIGHT_AND_DARK.insideUr : LIGHT_AND_DARK.insideEn}</p>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
            {ur ? 'ایک زاویہ، دو مسئلے: چھتہ، برف اور ہیرا' : 'One angle, two problems: comb, ice and diamond'}
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {ANGLES.map((a) => (
              <div key={a.deg} className="rounded-xl border border-stone-200 p-5 flex gap-4">
                <span className="font-courier text-2xl font-bold text-amber-800 shrink-0" dir="ltr">{a.deg}</span>
                <p className={`text-sm text-stone-800 leading-relaxed${uf}`}>{ur ? a.ur : a.en}</p>
              </div>
            ))}
          </div>
          <p className={`text-xs text-stone-500 leading-relaxed${uf}`}>{ur ? ANGLE_CAVEAT.ur : ANGLE_CAVEAT.en}</p>
        </div>

        <p role="note" className={`rounded-xl border-2 border-red-300 bg-red-50 p-4 text-sm font-semibold text-red-900${uf}`}>
          {ur ? HONEY_SAFETY.ur : HONEY_SAFETY.en}
        </p>
      </div>
    </section>
  );
};
```

### FILE 9/17 — `src/components/beeSign/PrismHive.tsx` — MODE: FULL

```tsx
import React, { useId } from 'react';
import { SOURCE_VERSE } from '../../data/beeSign/nineDimensions';
import { TEN_DIMENSIONS, SPECTRUM_CELLS, byRole, bySlot, type CellSlot } from '../../data/beeSign/tenDimensions';

/**
 * Prism & Hive: the 10 Dimensions of Health as one picture.
 * White light (Spiritual) falls on the hexagonal prism (Physical) and splits into the 7 colours of the spectrum,
 * which pour into the 7 cells of one piece of comb (a green centre and a ring of 6), held by the
 * hive frame (Environmental). 1 + 1 + 1 + 7 = 10. Static when the user prefers reduced motion.
 */

const W = 360;
const H = 500;
/** The prism is a regular hexagon of six triangles (Option B, 2026-12-02). Light enters the upper-left face and
 * leaves through the bottom face, 60° away, the way six-sided ice crystals make the 22° halo. */
const PRISM = { x: 180, y: 160, r: 50 };
const PRISM_H = PRISM.r * 0.866;
const ENTRY = { x: PRISM.x - PRISM.r * 0.75, y: PRISM.y - PRISM_H / 2 }; // midpoint of the upper-left face
const EXIT = { x: PRISM.x, y: PRISM.y + PRISM_H }; // midpoint of the bottom face
const BEAM_START = { x: 96, y: 58 };
const HIVE = { x: 180, y: 352 };
const CELL_R = 35;
const NEIGHBOUR = Math.sqrt(3) * CELL_R; // centre-to-centre distance of touching hexagons
const FRAME_R = 122;

const SLOT_OFFSET: Record<CellSlot, { dx: number; dy: number }> = {
  centre: { dx: 0, dy: 0 },
  top: { dx: 0, dy: -NEIGHBOUR },
  topRight: { dx: NEIGHBOUR * 0.866, dy: -NEIGHBOUR / 2 },
  bottomRight: { dx: NEIGHBOUR * 0.866, dy: NEIGHBOUR / 2 },
  bottom: { dx: 0, dy: NEIGHBOUR },
  bottomLeft: { dx: -NEIGHBOUR * 0.866, dy: NEIGHBOUR / 2 },
  topLeft: { dx: -NEIGHBOUR * 0.866, dy: -NEIGHBOUR / 2 },
};

/** Flat-top hexagon points. */
function hex(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (60 * i * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

const FRAME_TOP_Y = HIVE.y - FRAME_R * 0.866;

interface Props {
  lang: 'en' | 'ur';
  activeId: number;
  onSelect: (dimensionId: number) => void;
}

export const PrismHive: React.FC<Props> = ({ lang, activeId, onSelect }) => {
  const uid = useId().replace(/:/g, '');
  const ur = lang === 'ur';
  const urFont = ur ? { fontFamily: "'Noto Nastaliq Urdu', serif" } : undefined;
  const label = (id: number) => {
    const d = TEN_DIMENSIONS.find((x) => x.id === id)!;
    return ur ? d.shortUr : d.shortEn;
  };
  const press = (id: number) => ({
    role: 'button',
    tabIndex: 0,
    'aria-pressed': activeId === id,
    'aria-label': (() => {
      const d = TEN_DIMENSIONS.find((x) => x.id === id)!;
      return `${d.titleEn} / ${d.titleUr}`;
    })(),
    onClick: () => onSelect(id),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect(id);
      }
    },
    className: 'hit',
  });

  const beam = byRole('beam');
  const prism = byRole('prism');
  const frame = byRole('frame');

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="prism-hive w-full max-w-[380px] h-auto select-none"
      role="group"
      aria-label={ur ? 'منشور اور چھتا: صحت کی 10 جہتیں' : 'Prism and Hive: 10 Dimensions of Health'}
    >
      <style>{`
        .prism-hive .hit { cursor: pointer; outline: none; }
        .prism-hive .hit:focus-visible .ring { stroke: currentColor; stroke-width: 3; }
        .prism-hive .beam-flow { stroke-dasharray: 6 9; animation: ph-beam 1.6s linear infinite; }
        .prism-hive .ray { stroke-dasharray: 1; stroke-dashoffset: 1; animation: ph-ray 0.9s ease-out forwards; }
        .prism-hive .cell-in { opacity: 0; animation: ph-cell 0.5s ease-out forwards; }
        @keyframes ph-beam { to { stroke-dashoffset: -30; } }
        @keyframes ph-ray { to { stroke-dashoffset: 0; } }
        @keyframes ph-cell { to { opacity: 1; } }
        [data-theme='neon'] .prism-hive .glow { filter: url(#${uid}-glow); }
        @media (prefers-reduced-motion: reduce) {
          .prism-hive .beam-flow, .prism-hive .ray, .prism-hive .cell-in { animation: none; stroke-dashoffset: 0; opacity: 1; }
        }
      `}</style>
      <defs>
        <filter id={`${uid}-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* The Source: verse, not an image */}
      <text x={W / 2} y="22" textAnchor="middle" fontSize="18" fill="var(--pos-text, #14532D)" style={{ fontFamily: "'Amiri Quran','Amiri',serif" }} direction="rtl">
        {SOURCE_VERSE.text}
      </text>
      <text x={W / 2} y="38" textAnchor="middle" fontSize="9" fill="var(--pos-muted, #57534E)" className="font-courier">
        {SOURCE_VERSE.ref}
      </text>

      {/* White beam = Spiritual */}
      <g {...press(beam.id)}>
        <line x1={BEAM_START.x} y1={BEAM_START.y} x2={ENTRY.x} y2={ENTRY.y} stroke="transparent" strokeWidth="26" />
        <line x1={BEAM_START.x} y1={BEAM_START.y} x2={ENTRY.x} y2={ENTRY.y} stroke="var(--pos-light, #C5A059)" strokeWidth={activeId === beam.id ? 9 : 6} strokeOpacity="0.45" strokeLinecap="round" className="glow ring" />
        <line x1={BEAM_START.x} y1={BEAM_START.y} x2={ENTRY.x} y2={ENTRY.y} stroke="var(--pos-light, #C5A059)" strokeWidth="2" className="beam-flow" />
        <text x={BEAM_START.x + 26} y={BEAM_START.y + 8} fontSize={ur ? 11 : 10} fontWeight="700" fill="var(--pos-text, #14532D)" style={urFont}>
          {ur ? 'سفید روشنی' : 'White light'} · {label(beam.id)}
        </text>
      </g>

      {/* Seven rays, red → violet, from the prism base into the top of the hive */}
      {SPECTRUM_CELLS.map((slot, i) => {
        const d = bySlot(slot);
        const x1 = EXIT.x - 18 + i * 6;
        const x2 = HIVE.x - 60 + i * 20;
        return (
          <line
            key={`ray-${slot}`}
            x1={x1}
            y1={EXIT.y}
            x2={x2}
            y2={FRAME_TOP_Y + 2}
            pathLength={1}
            stroke={d.color}
            strokeWidth={activeId === d.id ? 4 : 2.4}
            strokeLinecap="round"
            className="ray glow"
            style={{ animationDelay: `${0.3 + i * 0.1}s` }}
          />
        );
      })}

      {/* Prism = Physical: the body takes in the light. A hexagon of six triangles. */}
      <g {...press(prism.id)}>
        <polygon
          points={hex(PRISM.x, PRISM.y, PRISM.r)}
          fill={`url(#${uid}-glass)`}
          stroke="var(--pos-prism, #C5A059)"
          strokeWidth={activeId === prism.id ? 3.5 : 2}
          strokeLinejoin="round"
          className="glow ring"
        />
        {Array.from({ length: 6 }, (_, i) => {
          const a = (60 * i * Math.PI) / 180;
          return (
            <line key={i} x1={PRISM.x} y1={PRISM.y} x2={PRISM.x + PRISM.r * Math.cos(a)} y2={PRISM.y + PRISM.r * Math.sin(a)} stroke="var(--pos-prism, #C5A059)" strokeOpacity="0.35" strokeWidth="1" />
          );
        })}
        <line x1={ENTRY.x} y1={ENTRY.y} x2={EXIT.x} y2={EXIT.y} stroke="var(--pos-light, #C5A059)" strokeOpacity="0.8" strokeWidth="2" strokeLinecap="round" />
        <text x={PRISM.x - PRISM.r - 8} y={PRISM.y + 24} textAnchor="end" fontSize={ur ? 11 : 10} fontWeight="700" fill="var(--pos-text, #14532D)" style={urFont}>
          {ur ? 'منشور' : 'Prism'} · {label(prism.id)}
        </text>
      </g>

      {/* Hive frame = Environmental */}
      <g {...press(frame.id)}>
        <polygon
          points={hex(HIVE.x, HIVE.y, FRAME_R)}
          fill="transparent"
          stroke="var(--pos-prism, #C5A059)"
          strokeWidth={activeId === frame.id ? 3.5 : 2}
          strokeDasharray={activeId === frame.id ? undefined : '6 5'}
          className="ring"
        />
        <text x={HIVE.x} y={HIVE.y + FRAME_R * 0.866 + 20} textAnchor="middle" fontSize={ur ? 11 : 10} fontWeight="700" fill="var(--pos-text, #14532D)" style={urFont}>
          {ur ? 'چھتے کا فریم' : 'Hive frame'} · {label(frame.id)}
        </text>
      </g>

      {/* Seven cells: the colours of white light */}
      {SPECTRUM_CELLS.map((slot, i) => {
        const d = bySlot(slot);
        const { dx, dy } = SLOT_OFFSET[slot];
        const cx = HIVE.x + dx;
        const cy = HIVE.y + dy;
        const on = activeId === d.id;
        return (
          <g key={slot} {...press(d.id)}>
            <g className="cell-in" style={{ animationDelay: `${1 + i * 0.08}s` }}>
              <polygon
                points={hex(cx, cy, CELL_R - 1.5)}
                fill={d.color}
                fillOpacity={on ? 0.95 : 0.16}
                stroke={d.color}
                strokeWidth={on ? 3 : 2}
                className="glow ring"
              />
              <text x={cx} y={cy - 5} textAnchor="middle" fontSize="10" fontWeight="800" className="font-courier" fill={on ? '#000000' : 'var(--pos-text, #14532D)'}>
                {String(d.id).padStart(2, '0')}
              </text>
              <text x={cx} y={cy + 10} textAnchor="middle" fontSize={ur ? 11 : 8.6} fontWeight="700" fill={on ? '#000000' : 'var(--pos-text-2, #292524)'} style={urFont}>
                {ur ? d.shortUr : d.shortEn}
              </text>
            </g>
          </g>
        );
      })}

      <text x={W / 2} y={H - 4} textAnchor="middle" fontSize={ur ? 10 : 8.5} fill="var(--pos-muted, #57534E)" style={urFont}>
        {ur ? '1 روشنی + 1 منشور + 1 فریم + 7 خانے = 10 جہتیں' : '1 light + 1 prism + 1 frame + 7 cells = 10 dimensions'}
      </text>
    </svg>
  );
};
```

### FILE 10/17 — `src/components/beeSign/SignOfTheBeePage.tsx` — MODE: FULL

```tsx
import { Link } from 'react-router-dom';
import { useLang } from '../../i18n';
import { BeeSign } from './BeeSign';
import { TenDimensions } from './TenDimensions';
import './beeSign.css';

/**
 * /sign-of-the-bee: the verse and hive sections, moved here from shafishifa.com on 5 Dec 2026 so the
 * clinical site stays focused on finding care. Content is unchanged from Shafi Shifa:
 *   1. The Sign of the Bee: Surah An-Nahl 16:68-69 beside what science observes (data/beeSign/beeSign.ts)
 *   2. Prism & Hive: the 10 Dimensions of Health as one picture (data/beeSign/tenDimensions.ts)
 * The two older drafts (9-dimension honeycomb, Prism of Shifa) are kept in archive/shafishifa-moved/.
 */
export default function SignOfTheBeePage() {
  const { lang } = useLang();
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';

  return (
    <main className="bee-page w-full min-h-dvh pt-24 pb-20 space-y-16" dir={ur ? 'rtl' : 'ltr'}>
      <header className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          {ur ? <span className="font-urdu normal-case tracking-normal">ہنی بی کوڈ اسٹوڈیو · شافی شفا</span> : 'Honey Bee Code Studio · Shafi Shifa'}
        </p>
        <h1 className={`font-gazette text-3xl sm:text-5xl font-bold text-stone-900 leading-tight${uf}`}>
          {ur ? 'شہد کی مکھی کی نشانی، اور صحت کی دس جہتیں' : 'The Sign of the Bee, and ten dimensions of health'}
        </h1>
        <p className={`max-w-3xl text-base text-stone-700 leading-relaxed${uf}`}>
          {ur
            ? 'یہ حصے پہلے شافی شفا پر تھے۔ اب یہ یہاں ہیں تاکہ شافی شفا ڈاکٹر تلاش کرنے پر مرکوز رہے۔ آیت سائنس کی پیش گوئی کا دعویٰ نہیں؛ سائنس اس چیز کی مثال دیتی ہے جس کا آیت ذکر کرتی ہے۔'
            : 'These sections used to live on Shafi Shifa. They are here now, so Shafi Shifa can stay focused on finding a doctor. The verse is not claimed to predict science; science illustrates what the verse mentions.'}
        </p>
      </header>

      <BeeSign lang={lang} />

      <section id="ten-dimensions" className="max-w-[1280px] mx-auto px-4 sm:px-8" aria-labelledby="ten-title">
        <div className="grid gap-10 lg:grid-cols-12 items-center rounded-2xl border border-stone-300 bg-white p-6 sm:p-10 shadow-sm">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
              {ur ? <span className="font-urdu normal-case tracking-normal">منشور اور چھتا</span> : 'Prism & Hive'}
            </p>
            <h2 id="ten-title" className={`font-gazette text-3xl sm:text-4xl font-bold text-stone-900 leading-tight${uf}`}>
              {ur ? 'ایک روشنی، دس جہتیں' : 'One light. Ten dimensions of health.'}
            </h2>
            <p className={`text-base text-stone-700 leading-relaxed${uf}`}>
              {ur
                ? 'سفید روشنی منشور سے گزر کر سات رنگوں میں بٹتی ہے، اور وہ سات رنگ چھتے کے سات خانوں کو بھرتے ہیں۔'
                : 'White light passes through the prism, splits into seven colours, and those seven fill the seven cells of the hive.'}
            </p>
            <p className={`text-sm text-stone-600 leading-relaxed${uf}`}>
              {ur
                ? 'روشنی روحانی صحت ہے، منشور جسمانی، چھتے کا فریم ماحولیاتی، اور سات خانے باقی سات جہتیں۔ کسی بھی حصے کو ٹچ کریں۔ (سات رنگ نیوٹن کی تقسیم ہے؛ اصل طیف مسلسل ہے۔)'
                : 'The light is Spiritual health, the prism is Physical, the hive frame is Environmental, and the seven cells are the other seven. Tap any part. (Seven is Newton’s way of naming the colours; the real spectrum is continuous.)'}
            </p>
          </div>
          <div className="lg:col-span-6 flex justify-center min-w-0">
            <TenDimensions lang={lang} />
          </div>
        </div>
      </section>

      <nav className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-wrap gap-3" aria-label={ur ? 'مزید' : 'More'}>
        <a
          href="https://shafishifa.com/"
          className={`min-h-12 inline-flex items-center px-5 rounded-xl bg-emerald-800 text-white font-semibold hover:bg-emerald-900${uf}`}
        >
          {ur ? 'شافی شفا پر ڈاکٹر تلاش کریں ↗' : 'Find a doctor on Shafi Shifa ↗'}
        </a>
        <Link
          to="/taxonomy"
          className={`min-h-12 inline-flex items-center px-5 rounded-xl border border-stone-400 text-stone-900 font-semibold hover:bg-white${uf}`}
        >
          {ur ? 'قرآنی اصطلاحات' : 'Quranic terms of healing'}
        </Link>
      </nav>
    </main>
  );
}
```

### FILE 11/17 — `src/components/beeSign/TenDimensions.tsx` — MODE: FULL

```tsx
import React, { useState } from 'react';
import { AN_NAHL, TRADITIONAL_WISDOM_NOTE } from '../../data/beeSign/nineDimensions';
import { TEN_DIMENSIONS } from '../../data/beeSign/tenDimensions';
import { NINE_PILLARS } from '../../data/beeSign/ninePillars.legacy';
import { PrismHive } from './PrismHive';

interface Props {
  lang: 'en' | 'ur';
  /** Where "Explore" goes. Default: the matching service on shafishifa.com, in a new tab. */
  onExplore?: (gatewayTarget: string) => void;
}

const ROLE_LABEL = {
  beam: { en: 'The white light', ur: 'سفید روشنی' },
  prism: { en: 'The prism', ur: 'منشور' },
  frame: { en: 'The hive frame', ur: 'چھتے کا فریم' },
  cell: { en: 'A cell of the hive', ur: 'چھتے کا ایک خانہ' },
} as const;

/**
 * The 10 Dimensions of Health: Prism & Hive (default), with the Classic 9 Pillars kept behind a tab.
 * Replaces the earlier "9 Dimensions" panel (NineDimensionsHoneycomb.tsx is kept in the repo, unused).
 */
export const SHAFI_SHIFA_SERVICES = 'https://shafishifa.com/#gateways';

export const TenDimensions: React.FC<Props> = ({ lang, onExplore }) => {
  const explore = onExplore ?? (() => window.open(SHAFI_SHIFA_SERVICES, '_blank', 'noopener,noreferrer'));
  const ur = lang === 'ur';
  const [view, setView] = useState<'prism' | 'legacy'>('prism');
  const [activeId, setActiveId] = useState(4); // start with the light
  const dim = TEN_DIMENSIONS.find((d) => d.id === activeId)!;

  return (
    <div className="w-full min-w-0 flex flex-col items-center space-y-4">
      <div className="text-center space-y-1">
        <div className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          {ur ? 'منشور اور چھتا · سورۃ النحل' : 'Prism & Hive · Surah An-Nahl'}
        </div>
        <h2 className="font-gazette text-xl font-bold text-stone-900">
          {ur ? <span className="font-urdu">صحت کی 10 جہتیں</span> : '10 Dimensions of Health'}
        </h2>
        <p className="text-lg text-emerald-900" dir="rtl" lang="ar" style={{ fontFamily: "'Amiri Quran', 'Amiri', serif" }}>
          {AN_NAHL.keyPhrase}
          <span className="text-xs text-stone-600 font-courier mx-2" dir="ltr">({AN_NAHL.keyPhraseRef})</span>
        </p>
      </div>

      <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg" role="tablist" aria-label="Framework view">
        {(['prism', 'legacy'] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
              view === v ? 'bg-white text-stone-950 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {v === 'prism' ? (ur ? 'منشور اور چھتا' : 'Prism & Hive') : ur ? 'کلاسک 9 ستون' : 'Classic 9 Pillars'}
          </button>
        ))}
      </div>

      {view === 'prism' ? (
        <>
          <PrismHive lang={lang} activeId={activeId} onSelect={setActiveId} />
          {/* The same ten as large tap targets: a swipe strip on phones, a grid on laptops */}
          <div
            className="w-full flex gap-2 overflow-x-auto snap-x snap-mandatory pb-1 lg:grid lg:grid-cols-2 lg:overflow-visible"
            role="group"
            aria-label={ur ? 'جہت منتخب کریں' : 'Choose a dimension'}
            data-testid="dimension-strip"
            dir={ur ? 'rtl' : 'ltr'}
          >
            {TEN_DIMENSIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setActiveId(d.id)}
                aria-pressed={activeId === d.id}
                className={`snap-start shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 min-h-11 min-w-0 text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeId === d.id ? 'bg-stone-900 text-white border-stone-900' : 'bg-white text-stone-800 border-stone-300 hover:border-stone-500'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full border border-stone-400 shrink-0" style={{ background: d.color }} aria-hidden="true" />
                <span className="font-courier">{String(d.id).padStart(2, '0')}</span>
                <span className={ur ? 'font-urdu' : ''}>{ur ? d.shortUr : d.shortEn}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <ol className="w-full max-w-[340px] grid grid-cols-1 gap-1.5 text-xs">
          {NINE_PILLARS.map((p) => (
            <li key={p.id} className="flex items-center gap-2 rounded-lg border border-stone-200 bg-[#FAF7F0] px-3 py-2">
              <span className="font-courier font-bold text-emerald-900">{String(p.id).padStart(2, '0')}</span>
              <span className="font-semibold text-stone-900">{p.titleEn}</span>
              <span className="font-urdu text-emerald-900 ms-auto" dir="rtl">{p.titleUr}</span>
            </li>
          ))}
        </ol>
      )}

      {/* The chosen dimension: where it sits, wisdom layer, clinical layer */}
      <div className="w-full gold-card p-4 space-y-1.5" aria-live="polite">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-courier font-bold text-emerald-900">
            {ur ? 'جہت' : 'Dimension'} {String(dim.id).padStart(2, '0')} {ur ? 'از' : 'of'} 10 · {ur ? ROLE_LABEL[dim.role].ur : ROLE_LABEL[dim.role].en}
          </span>
          <button
            type="button"
            onClick={() => explore(dim.gatewayTarget)}
            className="text-xs font-semibold text-amber-800 hover:underline"
          >
            {onExplore ? (ur ? 'سروس دیکھیں ←' : 'Explore Service →') : ur ? 'شافی شفا پر سروس ↗' : 'Service on Shafi Shifa ↗'}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="inline-block w-3 h-3 rounded-full border border-stone-400" style={{ backgroundColor: dim.color }} />
          <span className="font-gazette font-bold text-base text-stone-900">{dim.titleEn}</span>
        </div>
        <div className="font-urdu text-sm text-emerald-900" dir="rtl">{dim.titleUr}</div>
        <p className="text-xs text-stone-700 leading-relaxed">
          <span className="font-semibold text-amber-900">Wisdom: </span>
          {dim.wisdomEn}
        </p>
        <p className="text-xs text-stone-600 leading-relaxed">
          <span className="font-semibold text-emerald-900">Clinical: </span>
          {dim.clinicalEn}
        </p>
        <p className="text-xs text-stone-600 italic pt-1 border-t border-stone-200">{TRADITIONAL_WISDOM_NOTE}</p>
      </div>
    </div>
  );
};
```

### FILE 12/17 — `src/components/beeSign/beeSign.css` — MODE: FULL

```css
/* Sign of the Bee page (moved from Shafi Shifa, 5 Dec 2026). Loads only with /sign-of-the-bee.
 * The verse face (Amiri Quran) and the Gazette faces are scoped to .bee-page so nothing else changes. */
@import url('https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Playfair+Display:wght@700&display=swap');

.bee-page { background: #F6F1E7; color: #1C1917; }
.bee-page .font-gazette { font-family: 'Playfair Display', Georgia, serif; }
.bee-page .font-courier { font-family: 'Courier Prime', ui-monospace, 'Courier New', monospace; }
.bee-page .gold-card {
  background-color: #FAF7F0;
  border: 1px solid rgba(212, 175, 55, 0.6);
  border-radius: 0.75rem;
  box-shadow: inset 0 0 0 3px #FAF7F0, inset 0 0 0 4px rgba(212, 175, 55, 0.45);
}
.bee-page :is([lang='ur'], .font-urdu) { line-height: 2.1; }
```

### FILE 13/17 — `src/data/beeSign/beeSign.ts` — MODE: FULL

```ts
/**
 * "The Sign of the Bee": Surah An-Nahl 16:68–69 set beside what science observes.
 * Source: the owner's audited research files 06–11 (audit date 2 Dec 2026). Rules kept from the audit:
 *  - The verse is not claimed to predict science; science illustrates what the verse mentions.
 *  - Every link carries a tier: T1 literal & observable, T2 mechanism illustrates the verse, T3 reflection.
 *  - Shifa' is indefinite ("a healing"), never a cure-all. Honey is never for infants under 12 months.
 *  - Wax comb does not split light; light guides the bee outside, the honey is made in the dark.
 */

export type Tier = 'T1' | 'T2' | 'T3';

export const VERSE_68 =
  'وَأَوْحَىٰ رَبُّكَ إِلَى النَّحْلِ أَنِ اتَّخِذِي مِنَ الْجِبَالِ بُيُوتًا وَمِنَ الشَّجَرِ وَمِمَّا يَعْرِشُونَ';
export const VERSE_69 =
  'ثُمَّ كُلِي مِن كُلِّ الثَّمَرَاتِ فَاسْلُكِي سُبُلَ رَبِّكِ ذُلُلًا ۚ يَخْرُجُ مِن بُطُونِهَا شَرَابٌ مُّخْتَلِفٌ أَلْوَانُهُ فِيهِ شِفَاءٌ لِّلنَّاسِ ۗ إِنَّ فِي ذَٰلِكَ لَآيَةً لِّقَوْمٍ يَتَفَكَّرُونَ';
export const VERSE_EN =
  'And your Lord inspired the bee: "Take for yourself homes in the mountains, in the trees, and in what they construct. Then eat from all the fruits and follow the ways of your Lord, made easy." From their bellies comes a drink of varying colours, in which there is healing for people. Indeed in that is a sign for people who reflect. (An-Nahl 16:68–69)';

export interface BeeLink {
  phrase: string;
  translit: string;
  meaningEn: string;
  scienceEn: string;
  scienceUr: string;
  tier: Tier;
  /** A tier note shown beside the badge when the link is split (e.g. "vision is T2"). */
  tierNoteEn?: string;
}

export const BEE_LINKS: BeeLink[] = [
  {
    phrase: 'أَوْحَىٰ',
    translit: 'Awḥā',
    meaningEn: 'Inspired: swift, hidden instruction placed in the bee',
    scienceEn: 'Comb building, foraging and the dance are inborn. No bee is taught them.',
    scienceUr: 'چھتہ بنانا، رس جمع کرنا اور رقص فطری ہیں۔ کسی مکھی کو یہ سکھایا نہیں جاتا۔',
    tier: 'T2',
  },
  {
    phrase: 'بُيُوتًا',
    translit: 'Buyūtan',
    meaningEn: 'Homes in mountains, in trees, and in what people build',
    scienceEn: 'Wild colonies nest in rock cavities and hollow trees; kept colonies live in hives. The comb plan is the same in all three.',
    scienceUr: 'جنگلی چھتے چٹانوں اور کھوکھلے درختوں میں، پالتو چھتے ڈبوں میں۔ تینوں میں چھتے کا نقشہ ایک سا ہے۔',
    tier: 'T1',
  },
  {
    phrase: 'كُلِي',
    translit: 'Kulī',
    meaningEn: 'Eat from all the produce of plants',
    scienceEn: 'Bees take nectar and pollen from a huge range of plants, and honeydew too. Their UV vision helps them find flowers.',
    scienceUr: 'مکھیاں بے شمار پودوں سے رس اور زرگل لیتی ہیں۔ الٹرا وائلٹ نظر پھول ڈھونڈنے میں مدد دیتی ہے۔',
    tier: 'T1',
    tierNoteEn: 'vision is T2',
  },
  {
    phrase: 'سُبُلَ رَبِّكِ ذُلُلًا',
    translit: 'Subula rabbiki dhululā',
    meaningEn: 'Follow the ways of your Lord, made easy',
    scienceEn: 'Bees steer by the sun and the polarised light of the sky, use landmarks, and share the route with the waggle dance.',
    scienceUr: 'مکھی سورج اور آسمان کی روشنی کو قطب نما بناتی ہے، نشانیاں یاد رکھتی ہے اور رقص سے راستہ بتاتی ہے۔',
    tier: 'T2',
  },
  {
    phrase: 'مِن بُطُونِهَا',
    translit: 'Min buṭūnihā',
    meaningEn: 'From their bellies comes a drink',
    scienceEn: 'Nectar is carried and worked in the honey stomach with enzymes, then passed on and dried by fanning.',
    scienceUr: 'رس شہد کی تھیلی میں خامروں سے بدلتا ہے، پھر پروں کی ہوا سے گاڑھا ہوتا ہے۔',
    tier: 'T1',
  },
  {
    phrase: 'مُّخْتَلِفٌ أَلْوَانُهُ',
    translit: 'Mukhtalifun alwānuh',
    meaningEn: 'Of varying colours',
    scienceEn: 'Honey runs from water-white to dark amber, depending on the flowers. Classical scholars already tied colour to what the bee eats.',
    scienceUr: 'شہد کا رنگ پانی جیسے سفید سے گہرے کہربائی تک، پھولوں کے مطابق بدلتا ہے۔',
    tier: 'T1',
  },
  {
    phrase: 'فِيهِ شِفَاءٌ',
    translit: 'Fīhi shifāʾ',
    meaningEn: 'In it is a healing (indefinite: a healing, not every cure)',
    scienceEn: 'Evidence supports honey for cough in children over one year, for wound care with medical-grade honey, and for antibacterial action.',
    scienceUr: 'ایک سال سے بڑے بچوں کی کھانسی، زخم کی دیکھ بھال (طبی شہد) اور جراثیم کش اثر کے شواہد موجود ہیں۔',
    tier: 'T1',
  },
];

export const TIER_LABEL: Record<Tier, { en: string; ur: string }> = {
  T1: { en: 'Observed', ur: 'مشاہدہ' },
  T2: { en: 'Illustrates', ur: 'وضاحت' },
  T3: { en: 'Reflection', ur: 'غور و فکر' },
};

export const HONEY_SAFETY = {
  en: 'Never give honey to a baby under 12 months (risk of infant botulism). People with diabetes should count honey as sugar.',
  ur: 'ایک سال سے کم عمر بچے کو شہد ہرگز نہ دیں (بوٹولزم کا خطرہ)۔ ذیابیطس کے مریض شہد کو چینی ہی شمار کریں۔',
};

/** Light outside guides the gathering; darkness inside protects the making. */
export const LIGHT_AND_DARK = {
  outsideEn: 'Outside, light is the bee’s guide: the sun sets her clock, the sky’s polarised light is her compass, and UV patterns lead her to flowers.',
  outsideUr: 'باہر روشنی مکھی کی رہنما ہے: سورج اس کی گھڑی، آسمان کی روشنی اس کا قطب نما، اور الٹرا وائلٹ نقش پھولوں تک راستہ۔',
  insideEn: 'Inside, the honey is made in the dark. Bees choose dark cavities and seal gaps with propolis; the warmth comes from their own muscles, about 35°C in the brood nest.',
  insideUr: 'اندر شہد اندھیرے میں بنتا ہے۔ مکھیاں تاریک جگہ چنتی ہیں اور دراڑیں بند کرتی ہیں؛ گرمی، تقریباً 35 ڈگری، ان کے اپنے پٹھوں سے آتی ہے۔',
};

/** One angle, two problems: the real geometric link between comb and diamond. */
export const ANGLES = [
  {
    deg: '120°',
    en: 'Where three walls meet on a surface: the hexagons of the comb, the faces of an ice crystal, and the walls of soap foam (Plateau’s laws). The flat hexagon is the proven best way to divide a surface (Hales, 1999).',
    ur: 'جہاں سطح پر تین دیواریں ملیں: چھتے کے خانے، برف کا قلم، اور صابن کے جھاگ۔ سطح کو بانٹنے کا سب سے کفایتی طریقہ چھ کونا خانہ ہے۔',
  },
  {
    deg: '109.47°',
    en: 'Where four meet in space: the three rhombi at the base of each cell, and the four bonds around every carbon atom in a diamond. Both come from one formula, arccos(−1/3).',
    ur: 'جہاں فضا میں چار ملیں: ہر خانے کی بنیاد کے تین معین، اور ہیرے میں ہر کاربن ایٹم کے چار بندھن۔ دونوں ایک ہی کلیے سے نکلتے ہیں۔',
  },
];

export const ANGLE_CAVEAT = {
  en: 'One principle of space solving two problems. Bees do not copy diamonds: comb is built by behaviour from wax, diamond grows by chemistry under pressure, and the bees’ base is close to, not exactly, the most economical shape.',
  ur: 'ایک ہی اصول، دو مختلف مسئلے۔ مکھیاں ہیرے کی نقل نہیں کرتیں: چھتہ موم سے رویے کے ذریعے بنتا ہے، ہیرا دباؤ میں کیمیا سے۔',
};
```

### FILE 14/17 — `src/data/beeSign/nineDimensions.ts` — MODE: FULL

```ts
import { NINE_PILLARS } from './ninePillars.legacy';

/**
 * 9 Dimensions of Health: traditional wisdom layer + modern clinical layer.
 * Clinical text comes from the legacy 9 Pillars (linked via legacyPillarId), so nothing is lost.
 * Dimension names are a proposal: confirm with the owner before launch.
 */

/** Surah An-Nahl 16:68–69, Uthmani script, copied from api.quran.com (v4, text_uthmani).
 *  REVIEW REQUIRED: a qualified person must check this against a printed Mushaf before going live. */
export const AN_NAHL = {
  source: 'https://api.quran.com/api/v4/quran/verses/uthmani?chapter_number=16',
  reviewedBy: null as string | null,
  verses: [
    {
      key: '16:68',
      text: 'وَأَوْحَىٰ رَبُّكَ إِلَى ٱلنَّحْلِ أَنِ ٱتَّخِذِى مِنَ ٱلْجِبَالِ بُيُوتًا وَمِنَ ٱلشَّجَرِ وَمِمَّا يَعْرِشُونَ',
    },
    {
      key: '16:69',
      text: 'ثُمَّ كُلِى مِن كُلِّ ٱلثَّمَرَٰتِ فَٱسْلُكِى سُبُلَ رَبِّكِ ذُلُلًا ۚ يَخْرُجُ مِنۢ بُطُونِهَا شَرَابٌ مُّخْتَلِفٌ أَلْوَٰنُهُۥ فِيهِ شِفَآءٌ لِّلنَّاسِ ۗ إِنَّ فِى ذَٰلِكَ لَـَٔايَةً لِّقَوْمٍ يَتَفَكَّرُونَ',
    },
  ],
  /** key phrase shown in the honeycomb header (part of 16:69) */
  keyPhrase: 'فِيهِ شِفَآءٌ لِّلنَّاسِ',
  keyPhraseRef: 'النحل ١٦:٦٩',
};

export interface HealthDimension {
  id: number;
  titleEn: string;
  titleUr: string;
  shortEn: string;        // 1–2 words that fit inside a hexagon
  shortUr: string;        // short Urdu label for the hexagon / prism node
  wisdomEn: string;       // traditional wisdom layer (general statement, no verse claimed)
  clinicalEn: string;     // modern clinical layer (from the legacy pillar)
  legacyPillarId: number;
  gatewayTarget: string;
  color: string;
}

const pillar = (id: number) => NINE_PILLARS.find((p) => p.id === id)!;

export const NINE_DIMENSIONS: HealthDimension[] = [
  { id: 1, titleEn: 'Physical & Somatic', titleUr: 'جسمانی صحت', shortEn: 'Physical', shortUr: 'جسم', wisdomEn: 'The body is a trust (amanah) to be cared for.', clinicalEn: pillar(1).focus, legacyPillarId: 1, gatewayTarget: pillar(1).gatewayTarget, color: '#14532D' },
  { id: 2, titleEn: 'Nutritional', titleUr: 'غذائی صحت', shortEn: 'Nutrition', shortUr: 'غذا', wisdomEn: 'Honey, "a drink of varying colours, in which there is healing" (An-Nahl 16:69), and wholesome food.', clinicalEn: pillar(5).focus, legacyPillarId: 5, gatewayTarget: pillar(5).gatewayTarget, color: '#92400E' },
  { id: 3, titleEn: 'Mental & Emotional', titleUr: 'ذہنی و جذباتی صحت', shortEn: 'Mind', shortUr: 'ذہن', wisdomEn: 'Tranquillity of the heart and a settled mind.', clinicalEn: pillar(4).focus, legacyPillarId: 4, gatewayTarget: pillar(4).gatewayTarget, color: '#1E3A8A' },
  { id: 4, titleEn: 'Spiritual & Ethical', titleUr: 'روحانی و اخلاقی صحت', shortEn: 'Spirit', shortUr: 'روح', wisdomEn: 'Healing sought with remembrance, gratitude and honest dealing.', clinicalEn: pillar(9).focus, legacyPillarId: 9, gatewayTarget: pillar(9).gatewayTarget, color: '#78350F' },
  { id: 5, titleEn: 'Family, Maternal & Child', titleUr: 'خاندان، زچہ و بچہ', shortEn: 'Family', shortUr: 'خاندان', wisdomEn: 'Mercy and care within the household, first for mothers and children.', clinicalEn: pillar(2).focus, legacyPillarId: 2, gatewayTarget: pillar(2).gatewayTarget, color: '#0F766E' },
  { id: 6, titleEn: 'Functional & Rehabilitative', titleUr: 'جسمانی بحالی', shortEn: 'Rehab', shortUr: 'بحالی', wisdomEn: 'Strength restored after weakness.', clinicalEn: pillar(6).focus, legacyPillarId: 6, gatewayTarget: pillar(6).gatewayTarget, color: '#166534' },
  { id: 7, titleEn: 'Environmental', titleUr: 'ماحولیاتی صحت', shortEn: 'Environment', shortUr: 'ماحول', wisdomEn: 'Stewardship of clean air, water and earth.', clinicalEn: pillar(7).focus, legacyPillarId: 7, gatewayTarget: pillar(7).gatewayTarget, color: '#B45309' },
  { id: 8, titleEn: 'Social & Community', titleUr: 'سماجی صحت', shortEn: 'Community', shortUr: 'سماج', wisdomEn: 'Like the hive, each member serves the whole community.', clinicalEn: pillar(8).focus, legacyPillarId: 8, gatewayTarget: pillar(8).gatewayTarget, color: '#3F6212' },
  { id: 9, titleEn: 'Acute & Protective', titleUr: 'ہنگامی و حفاظتی صحت', shortEn: 'Protection', shortUr: 'حفاظت', wisdomEn: 'Preserving a life is a duty of the highest order.', clinicalEn: pillar(3).focus, legacyPillarId: 3, gatewayTarget: pillar(3).gatewayTarget, color: '#9A3412' },
];

/**
 * Prism of Shifa layout (9 = 1 + 1 + 7):
 *   light from the Source (Allah, Ash-Shafi) = Spiritual dimension (4)
 *   the prism it passes through            = the body, Physical dimension (1)
 *   the 7 rays it splits into (red → violet) = the other 7 dimensions
 * Ray colour logic: red = emergency/protection, orange = food/energy, yellow = sun/environment,
 * green = growth/recovery, cyan = calm mind, blue = community trust, violet = family nurture.
 */
export const PRISM_LAYOUT = {
  beam: 4,
  prism: 1,
  rays: [9, 2, 7, 6, 3, 8, 5] as const, // in spectrum order, matches NEON_SPECTRUM
};

/** Source verse shown above the beam: Ash-Shu'ara 26:80 (already used in the 1122 banner). */
export const SOURCE_VERSE = {
  text: 'وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ',
  ref: 'الشعراء ٢٦:٨٠',
  captionEn: 'The Source of all healing is Allah, Ash-Shāfī',
  captionUr: 'شفا کا اصل سرچشمہ اللہ تعالیٰ ہے',
};

export const TRADITIONAL_WISDOM_NOTE =
  'Traditional wisdom is shown for reflection. It is not a substitute for advice from a PMDC-registered doctor.';
```

### FILE 15/17 — `src/data/beeSign/ninePillars.legacy.ts` — MODE: FULL

```ts
/**
 * LEGACY: the original "9 Pillars of Health" (moved here unchanged from GatewayTicket.tsx in PACK-02).
 * Owner rule: never discard earlier content. Each pillar is linked from a Dimension via legacyPillarId,
 * and the old wheel is still reachable through the "Classic 9 Pillars" toggle.
 */
export interface HealthPillar {
  id: number;
  titleEn: string;
  titleUr: string;
  focus: string;
  gatewayTarget: string;
  color: string;
}

export const NINE_PILLARS: HealthPillar[] = [
  { id: 1, titleEn: 'Somatic & Internal Care', titleUr: 'جسمانی و داخلی علاج', focus: 'PMDC adult physicians, cardiology, diabetes, and chronic disease control.', gatewayTarget: 'directory', color: '#14532D' },
  { id: 2, titleEn: 'Maternal & Child Health', titleUr: 'زچہ و بچہ اور اطفال', focus: '24/7 female obstetrics, pediatrics, neonatology, and safe delivery.', gatewayTarget: 'directory', color: '#0F766E' },
  { id: 3, titleEn: 'Surgical & Trauma', titleUr: 'سرجری و ایمرجنسی ٹراما', focus: 'Orthopedics, laparoscopic surgery, neurosurgery, and Rescue 1122 corridors.', gatewayTarget: 'flow', color: '#9A3412' },
  { id: 4, titleEn: 'Mental & Behavioral', titleUr: 'ذہنی و نفسیاتی صحت', focus: 'Compassionate psychiatric consultations, sleep care, and counseling.', gatewayTarget: 'matchmaker', color: '#1E3A8A' },
  { id: 5, titleEn: 'ShafiPharm & Diagnostics', titleUr: 'شافی فارم و لیبارٹریز', focus: '50%-subsidized clinical hardware, DRAP medicines, and flat Rs. 100 delivery.', gatewayTarget: 'shafipharm', color: '#92400E' },
  { id: 6, titleEn: 'Allied Rehabilitation', titleUr: 'فزیوتھراپی و بحالی', focus: '22+ AHPC disciplines including DPT, clinical nutrition, and speech therapy.', gatewayTarget: 'allied', color: '#166534' },
  { id: 7, titleEn: 'Preventive & AQI Shield', titleUr: 'انسدادِ وبا و سموگ تحفظ', focus: 'Dengue fever monitoring, smog AQI respiratory advisories, and immunization.', gatewayTarget: 'matchmaker', color: '#B45309' },
  { id: 8, titleEn: 'Regional UC Network', titleUr: '166 یونین کونسلز نیٹ ورک', focus: '36 Gujranwala city nodes across East, West, North, and neighbor tehsils.', gatewayTarget: 'nodes', color: '#3F6212' },
  { id: 9, titleEn: 'Medical Heritage & Ethics', titleUr: 'طبی ورثہ و دیانتداری', focus: 'Zero quackery, strict PMDC verification, and bilingual Nastaliq Urdu dignity.', gatewayTarget: 'flow', color: '#78350F' },
];
```

### FILE 16/17 — `src/data/beeSign/tenDimensions.ts` — MODE: FULL

```ts
import { NINE_PILLARS } from './ninePillars.legacy';

/**
 * The 10 Dimensions of Health, in the order the owner chose (2026-12-01; same list as the Health Dashboard).
 *
 * Prism & Hive structure (owner approved 2026-12-02, doc "Prism, Hive and Comic"):
 *   white beam  = Spiritual       (the Source)
 *   prism       = Physical        (the body takes in the light)
 *   hive frame  = Environmental   (home, water, air, city hold every cell)
 *   7 cells     = the 7 colours of white light: green centre + a ring of 6 in spectrum order
 * 1 + 1 + 1 + 7 = 10. White is never a cell: it is the source the seven come from.
 *
 * The earlier 9 Dimensions (nineDimensions.ts) and Classic 9 Pillars are kept, not discarded.
 */

export type DimensionRole = 'beam' | 'prism' | 'frame' | 'cell';
/** Where a cell sits in the 7-cell rosette (flat-top hexagons). */
export type CellSlot = 'centre' | 'top' | 'topRight' | 'bottomRight' | 'bottom' | 'bottomLeft' | 'topLeft';

export interface TenDimension {
  id: number;
  titleEn: string;
  titleUr: string;
  shortEn: string;
  shortUr: string;
  wisdomEn: string;
  clinicalEn: string;
  gatewayTarget: string;
  role: DimensionRole;
  slot?: CellSlot;
  /** Spectrum colour for cells (matches NEON_SPECTRUM); beam, prism and frame use the brand gold/white. */
  color: string;
}

const pillar = (id: number) => NINE_PILLARS.find((p) => p.id === id)!;

export const TEN_DIMENSIONS: TenDimension[] = [
  { id: 1, titleEn: 'Physical Health', titleUr: 'جسمانی صحت', shortEn: 'Physical', shortUr: 'جسم', wisdomEn: 'The body is a trust (amanah) to be cared for.', clinicalEn: pillar(1).focus, gatewayTarget: 'directory', role: 'prism', color: '#C5A059' },
  { id: 2, titleEn: 'Mental Health', titleUr: 'ذہنی صحت', shortEn: 'Mental', shortUr: 'ذہن', wisdomEn: 'A settled mind is the ground every other healing stands on.', clinicalEn: pillar(4).focus, gatewayTarget: 'matchmaker', role: 'cell', slot: 'bottom', color: '#00F0FF' },
  { id: 3, titleEn: 'Emotional Health', titleUr: 'جذباتی صحت', shortEn: 'Emotional', shortUr: 'جذبات', wisdomEn: 'Tranquillity of the heart.', clinicalEn: 'Counselling for grief, stress and family strain, with referral to psychologists when needed.', gatewayTarget: 'matchmaker', role: 'cell', slot: 'top', color: '#FF2D55' },
  { id: 4, titleEn: 'Spiritual Health', titleUr: 'روحانی صحت', shortEn: 'Spiritual', shortUr: 'روح', wisdomEn: 'Healing sought with remembrance, gratitude and honest dealing.', clinicalEn: pillar(9).focus, gatewayTarget: 'flow', role: 'beam', color: '#FFFFFF' },
  { id: 5, titleEn: 'Social Health', titleUr: 'سماجی صحت', shortEn: 'Social', shortUr: 'سماج', wisdomEn: 'Like the hive, each member serves the whole community.', clinicalEn: pillar(8).focus, gatewayTarget: 'nodes', role: 'cell', slot: 'topRight', color: '#FF9F0A' },
  { id: 6, titleEn: 'Maternal & Family Health', titleUr: 'زچہ بچہ اور خاندانی صحت', shortEn: 'Family', shortUr: 'خاندان', wisdomEn: 'Mercy and care within the household, first for mothers and children.', clinicalEn: pillar(2).focus, gatewayTarget: 'directory', role: 'cell', slot: 'centre', color: '#39FF14' },
  { id: 7, titleEn: 'Financial Health', titleUr: 'مالی صحت', shortEn: 'Financial', shortUr: 'مالی', wisdomEn: 'Honest trade and fair prices are part of care.', clinicalEn: 'Transparent consultation fees, and 50%-subsidized diagnostics and hardware through ShafiPharm.', gatewayTarget: 'shafipharm', role: 'cell', slot: 'bottomLeft', color: '#3D7BFF' },
  { id: 8, titleEn: 'Environmental Health', titleUr: 'ماحولیاتی صحت', shortEn: 'Environment', shortUr: 'ماحول', wisdomEn: 'Stewardship of clean air, water and earth.', clinicalEn: pillar(7).focus, gatewayTarget: 'matchmaker', role: 'frame', color: '#D4AF37' },
  { id: 9, titleEn: 'Intellectual Health', titleUr: 'فکری و علمی صحت', shortEn: 'Intellectual', shortUr: 'فکر', wisdomEn: 'Seek knowledge, and ask until you understand.', clinicalEn: 'Plain-language explanations of your diagnosis and care, in English and Urdu, so you decide together with your doctor.', gatewayTarget: 'flow', role: 'cell', slot: 'bottomRight', color: '#FFE600' },
  { id: 10, titleEn: 'Occupational Health', titleUr: 'پیشہ ورانہ صحت', shortEn: 'Occupational', shortUr: 'پیشہ', wisdomEn: 'There is dignity in honest work, and in coming home from it safe.', clinicalEn: 'Work injuries, factory-worker safety, back and joint care, and return-to-work physiotherapy.', gatewayTarget: 'allied', role: 'cell', slot: 'topLeft', color: '#BF5AF2' },
];

/** The seven cells in spectrum order (red → violet), the order the rays leave the prism. */
export const SPECTRUM_CELLS: CellSlot[] = ['top', 'topRight', 'bottomRight', 'centre', 'bottom', 'bottomLeft', 'topLeft'];

export const byRole = (role: DimensionRole) => TEN_DIMENSIONS.find((d) => d.role === role)!;
export const bySlot = (slot: CellSlot) => TEN_DIMENSIONS.find((d) => d.slot === slot)!;
```

### FILE 17/17 — `docs/aistudio-packs/HB-PACK-26.md` — MODE: FULL

```markdown
# HB-PACK-26 — Sign of the Bee + Prism & Hive move here from Shafi Shifa

Cut from commit `e31c442` → `a86c452` on 2026-12-05T13:41:37+00:00.
Net change: 15 files, +1278 / −1 lines (computed by git).

The verse (Surah An-Nahl 16:68–69 beside the science) and the Prism & Hive picture of the 10 Dimensions of Health move from shafishifa.com to their own page here, `/sign-of-the-bee`, so Shafi Shifa stays focused on finding a doctor. The content is unchanged. Two older drafts are kept in `archive/shafishifa-moved/` and are not built.

| File | Action | Mode | +/− | Target SHA-256 (12) |
|---|---|---|---|---|
| archive/shafishifa-moved/NineDimensionsHoneycomb.tsx | create | FULL | +180/−0 | 471b2bbda662 |
| archive/shafishifa-moved/PrismOfShifa.tsx | create | FULL | +160/−0 | a2acf97b10d5 |
| archive/shafishifa-moved/README.md | create | FULL | +11/−0 | abe450ed47cc |
| public/sitemap.xml | modify | FULL | +1/−0 | 0721f367696f |
| src/App.tsx | modify | PATCH | +9/−1 | 6b1f4e34fff4 |
| src/components/Footer.tsx | modify | PATCH | +1/−0 | 5de3e35b7311 |
| src/components/beeSign/BeeSign.tsx | create | FULL | +175/−0 | 8995bad2bfba |
| src/components/beeSign/PrismHive.tsx | create | FULL | +228/−0 | 3ad86b6f4de5 |
| src/components/beeSign/SignOfTheBeePage.tsx | create | FULL | +79/−0 | 968b01a49ca5 |
| src/components/beeSign/TenDimensions.tsx | create | FULL | +136/−0 | 500ce5c6300c |
| src/components/beeSign/beeSign.css | create | FULL | +14/−0 | 6d51f5789417 |
| src/data/beeSign/beeSign.ts | create | FULL | +126/−0 | 7d261f47d3a3 |
| src/data/beeSign/nineDimensions.ts | create | FULL | +79/−0 | cfe352d24d67 |
| src/data/beeSign/ninePillars.legacy.ts | create | FULL | +25/−0 | e062a479afe7 |
| src/data/beeSign/tenDimensions.ts | create | FULL | +54/−0 | 0a4c9adf74f9 |

Real line-by-line net change: `node scripts/verify-pack.mjs HB-PACK-26 --diff`, or the GitHub Action job summary. Verification: open the preview with `?verify=HB-PACK-26`.
```

## HUMAN CHECKS AFTER APPLYING (for the person, not the model)

- Open `/sign-of-the-bee`: heading, the An-Nahl verse in Arabic, the science links, then the Prism & Hive picture.
- Tap a dimension: the card below it updates; "Service on Shafi Shifa ↗" opens shafishifa.com in a new tab.
- Switch to Urdu: the page turns right-to-left and the Urdu reads cleanly.
- The footer shows "Sign of the Bee" beside "Qur'anic Taxonomy".
- The home page looks exactly as before.

## REPORT CONTRACT (your final message, exactly this shape)
```
PACK HB-PACK-26 — APPLIER SELF-REPORT (unverified until the verifier page is pasted below)
Files written as instructed: <list the FILE numbers you wrote, e.g. 1,2,3>
Files NOT written or only partly written: <list with the reason, or NONE>
PATCH blocks I could not locate: <file + block number, or NONE>
Edits I made that were NOT in this pack: <must be NONE; if not NONE, list every one>
Packages installed: <must be NONE>
Conditional repair steps: <DONE / ALREADY OK / COULD NOT for each, or NONE IN THIS PACK>
Next step for the human: open the preview URL with ?verify=HB-PACK-26 and paste the VERIFIER REPORT here.
Expected manifest seal: 8101e81ae313
```
Rules: no percentages, no "all good", no hash values, no summary of features. Only the facts above.
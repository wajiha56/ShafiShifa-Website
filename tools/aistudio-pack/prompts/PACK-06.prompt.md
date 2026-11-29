# AI STUDIO CHANGE PACK PACK-06 — Prism of Shifa: light from the Source, the body-prism, 7 neon rays = 9 Dimensions

Manifest seal: **ab70242bcb8d** · Base commit: `f4c8df0` · Files: 6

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
| 1 | src/dev/packs/PACK-06.json | create | FULL | manifest |
| 2 | src/components/NineDimensionsHoneycomb.tsx | modify | PATCH | +32/−10 |
| 3 | src/components/PrismOfShifa.tsx | create | FULL | +160/−0 |
| 4 | src/data/nineDimensions.ts | modify | FULL | +32/−9 |
| 5 | src/theme/neon.css | modify | PATCH | +10/−0 |
| 6 | docs/aistudio-packs/PACK-06.md | create | FULL | changelog |

<details><summary>diff: src/data/nineDimensions.ts</summary>

```diff
--- a/src/data/nineDimensions.ts
+++ b/src/data/nineDimensions.ts
@@ -31,6 +31,7 @@
   titleEn: string;
   titleUr: string;
   shortEn: string;        // 1–2 words that fit inside a hexagon
+  shortUr: string;        // short Urdu label for the hexagon / prism node
   wisdomEn: string;       // traditional wisdom layer (general statement, no verse claimed)
   clinicalEn: string;     // modern clinical layer (from the legacy pillar)
   legacyPillarId: number;
@@ -41,16 +42,38 @@
 const pillar = (id: number) => NINE_PILLARS.find((p) => p.id === id)!;
 
 export const NINE_DIMENSIONS: HealthDimension[] = [
-  { id: 1, titleEn: 'Physical & Somatic', titleUr: 'جسمانی صحت', shortEn: 'Physical', wisdomEn: 'The body is a trust (amanah) to be cared for.', clinicalEn: pillar(1).focus, legacyPillarId: 1, gatewayTarget: pillar(1).gatewayTarget, color: '#14532D' },
-  { id: 2, titleEn: 'Nutritional', titleUr: 'غذائی صحت', shortEn: 'Nutrition', wisdomEn: 'Honey, "a drink of varying colours, in which there is healing" (An-Nahl 16:69), and wholesome food.', clinicalEn: pillar(5).focus, legacyPillarId: 5, gatewayTarget: pillar(5).gatewayTarget, color: '#92400E' },
-  { id: 3, titleEn: 'Mental & Emotional', titleUr: 'ذہنی و جذباتی صحت', shortEn: 'Mind', wisdomEn: 'Tranquillity of the heart and a settled mind.', clinicalEn: pillar(4).focus, legacyPillarId: 4, gatewayTarget: pillar(4).gatewayTarget, color: '#1E3A8A' },
-  { id: 4, titleEn: 'Spiritual & Ethical', titleUr: 'روحانی و اخلاقی صحت', shortEn: 'Spirit', wisdomEn: 'Healing sought with remembrance, gratitude and honest dealing.', clinicalEn: pillar(9).focus, legacyPillarId: 9, gatewayTarget: pillar(9).gatewayTarget, color: '#78350F' },
-  { id: 5, titleEn: 'Family, Maternal & Child', titleUr: 'خاندان، زچہ و بچہ', shortEn: 'Family', wisdomEn: 'Mercy and care within the household, first for mothers and children.', clinicalEn: pillar(2).focus, legacyPillarId: 2, gatewayTarget: pillar(2).gatewayTarget, color: '#0F766E' },
-  { id: 6, titleEn: 'Functional & Rehabilitative', titleUr: 'جسمانی بحالی', shortEn: 'Rehab', wisdomEn: 'Strength restored after weakness.', clinicalEn: pillar(6).focus, legacyPillarId: 6, gatewayTarget: pillar(6).gatewayTarget, color: '#166534' },
-  { id: 7, titleEn: 'Environmental', titleUr: 'ماحولیاتی صحت', shortEn: 'Environment', wisdomEn: 'Stewardship of clean air, water and earth.', clinicalEn: pillar(7).focus, legacyPillarId: 7, gatewayTarget: pillar(7).gatewayTarget, color: '#B45309' },
-  { id: 8, titleEn: 'Social & Community', titleUr: 'سماجی صحت', shortEn: 'Community', wisdomEn: 'Like the hive, each member serves the whole community.', clinicalEn: pillar(8).focus, legacyPillarId: 8, gatewayTarget: pillar(8).gatewayTarget, color: '#3F6212' },
-  { id: 9, titleEn: 'Acute & Protective', titleUr: 'ہنگامی و حفاظتی صحت', shortEn: 'Protection', wisdomEn: 'Preserving a life is a duty of the highest order.', clinicalEn: pillar(3).focus, legacyPillarId: 3, gatewayTarget: pillar(3).gatewayTarget, color: '#9A3412' },
+  { id: 1, titleEn: 'Physical & Somatic', titleUr: 'جسمانی صحت', shortEn: 'Physical', shortUr: 'جسم', wisdomEn: 'The body is a trust (amanah) to be cared for.', clinicalEn: pillar(1).focus, legacyPillarId: 1, gatewayTarget: pillar(1).gatewayTarget, color: '#14532D' },
+  { id: 2, titleEn: 'Nutritional', titleUr: 'غذائی صحت', shortEn: 'Nutrition', shortUr: 'غذا', wisdomEn: 'Honey, "a drink of varying colours, in which there is healing" (An-Nahl 16:69), and wholesome food.', clinicalEn: pillar(5).focus, legacyPillarId: 5, gatewayTarget: pillar(5).gatewayTarget, color: '#92400E' },
+  { id: 3, titleEn: 'Mental & Emotional', titleUr: 'ذہنی و جذباتی صحت', shortEn: 'Mind', shortUr: 'ذہن', wisdomEn: 'Tranquillity of the heart and a settled mind.', clinicalEn: pillar(4).focus, legacyPillarId: 4, gatewayTarget: pillar(4).gatewayTarget, color: '#1E3A8A' },
+  { id: 4, titleEn: 'Spiritual & Ethical', titleUr: 'روحانی و اخلاقی صحت', shortEn: 'Spirit', shortUr: 'روح', wisdomEn: 'Healing sought with remembrance, gratitude and honest dealing.', clinicalEn: pillar(9).focus, legacyPillarId: 9, gatewayTarget: pillar(9).gatewayTarget, color: '#78350F' },
+  { id: 5, titleEn: 'Family, Maternal & Child', titleUr: 'خاندان، زچہ و بچہ', shortEn: 'Family', shortUr: 'خاندان', wisdomEn: 'Mercy and care within the household, first for mothers and children.', clinicalEn: pillar(2).focus, legacyPillarId: 2, gatewayTarget: pillar(2).gatewayTarget, color: '#0F766E' },
+  { id: 6, titleEn: 'Functional & Rehabilitative', titleUr: 'جسمانی بحالی', shortEn: 'Rehab', shortUr: 'بحالی', wisdomEn: 'Strength restored after weakness.', clinicalEn: pillar(6).focus, legacyPillarId: 6, gatewayTarget: pillar(6).gatewayTarget, color: '#166534' },
+  { id: 7, titleEn: 'Environmental', titleUr: 'ماحولیاتی صحت', shortEn: 'Environment', shortUr: 'ماحول', wisdomEn: 'Stewardship of clean air, water and earth.', clinicalEn: pillar(7).focus, legacyPillarId: 7, gatewayTarget: pillar(7).gatewayTarget, color: '#B45309' },
+  { id: 8, titleEn: 'Social & Community', titleUr: 'سماجی صحت', shortEn: 'Community', shortUr: 'سماج', wisdomEn: 'Like the hive, each member serves the whole community.', clinicalEn: pillar(8).focus, legacyPillarId: 8, gatewayTarget: pillar(8).gatewayTarget, color: '#3F6212' },
+  { id: 9, titleEn: 'Acute & Protective', titleUr: 'ہنگامی و حفاظتی صحت', shortEn: 'Protection', shortUr: 'حفاظت', wisdomEn: 'Preserving a life is a duty of the highest order.', clinicalEn: pillar(3).focus, legacyPillarId: 3, gatewayTarget: pillar(3).gatewayTarget, color: '#9A3412' },
 ];
+
+/**
+ * Prism of Shifa layout (9 = 1 + 1 + 7):
+ *   light from the Source (Allah, Ash-Shafi) = Spiritual dimension (4)
+ *   the prism it passes through            = the body, Physical dimension (1)
+ *   the 7 rays it splits into (red → violet) = the other 7 dimensions
+ * Ray colour logic: red = emergency/protection, orange = food/energy, yellow = sun/environment,
+ * green = growth/recovery, cyan = calm mind, blue = community trust, violet = family nurture.
+ */
+export const PRISM_LAYOUT = {
+  beam: 4,
+  prism: 1,
+  rays: [9, 2, 7, 6, 3, 8, 5] as const, // in spectrum order, matches NEON_SPECTRUM
+};
+
+/** Source verse shown above the beam: Ash-Shu'ara 26:80 (already used in the 1122 banner). */
+export const SOURCE_VERSE = {
+  text: 'وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ',
+  ref: 'الشعراء ٢٦:٨٠',
+  captionEn: 'The Source of all healing is Allah, Ash-Shāfī',
+  captionUr: 'شفا کا اصل سرچشمہ اللہ تعالیٰ ہے',
+};
 
 export const TRADITIONAL_WISDOM_NOTE =
   'Traditional wisdom is shown for reflection. It is not a substitute for advice from a PMDC-registered doctor.';
```
</details>

## FILES

### FILE 1/6 — `src/dev/packs/PACK-06.json` — MODE: FULL

```json
{
  "packId": "PACK-06",
  "title": "Prism of Shifa: light from the Source, the body-prism, 7 neon rays = 9 Dimensions",
  "baseCommit": "f4c8df0",
  "targetCommit": "eaa09f5",
  "createdAt": "2026-11-29T21:26:05+00:00",
  "files": [
    {"path":"src/components/NineDimensionsHoneycomb.tsx","action":"modify","baseSha256":"6c4d07c261abf9e67523c89e52d7f20b226fb0f02048f6ec83dff41d72e09dc8","targetSha256":"46cd9767c7c552f7d7af7a54279157fb6206aef6dbd1f16c467b07b8ff18214c","targetLines":180,"chunkHashes":["85ccaf2df2","3c006b6482","6e7473e348","72104badc2","8dc8aa9465","29905f05ff","11308a89ab","5955fe0f7a"]},
    {"path":"src/components/PrismOfShifa.tsx","action":"create","baseSha256":null,"targetSha256":"a2acf97b10d5a40356a67ff129a60086bf14b83c2860a48d610a9ab7de615d58","targetLines":160,"chunkHashes":["f58eeefe2c","0a7de8ebb9","9e35d1e3ac","215dc05d0b","9953349d43","c2b9ccd0fb","e6ea4a4374"]},
    {"path":"src/data/nineDimensions.ts","action":"modify","baseSha256":"25430b5eea8e9556d2961a794f0c2d8b346d4e6a821e419cbd2e7d90a048c175","targetSha256":"cfe352d24d676f9c3cb1b2405478200740800c28394b59fe3489c440a2dacfe3","targetLines":79,"chunkHashes":["2ea4f3bd50","4f59f84327","d63bf5a611","ed8cf8f656"]},
    {"path":"src/theme/neon.css","action":"modify","baseSha256":"f62a5b64dce52982984eae31d2f0245d3d03542096caf39f1198fc636fad64ef","targetSha256":"298adbe636cf0d66fc9e32771452a08bee7d17175a320e6d3b027203c793dee5","targetLines":180,"chunkHashes":["bff865ed38","a8fae2c369","4754ad024d","c58d17f5c4","35ac93b65d","13e8bc2bd5","b9d3ef642b","764991240e"]},
    {"path":"docs/aistudio-packs/PACK-06.md","action":"create","baseSha256":null,"targetSha256":"89284116915f0997bcc234996201462c4695764c04fea76600318b661e90b1ef","targetLines":13,"chunkHashes":["f87ba3a46b"]}
  ]
}
```

### FILE 2/6 — `src/components/NineDimensionsHoneycomb.tsx` — MODE: PATCH

Block 1/5:
```tsx
<<<<<<< SEARCH
import React, { useState } from 'react';
import { NINE_DIMENSIONS, AN_NAHL, TRADITIONAL_WISDOM_NOTE } from '../data/nineDimensions';
import { NINE_PILLARS } from '../data/ninePillars.legacy';

interface Props {
  lang: 'en' | 'ur';
=======
import React, { useState } from 'react';
import { NINE_DIMENSIONS, AN_NAHL, TRADITIONAL_WISDOM_NOTE } from '../data/nineDimensions';
import { NINE_PILLARS } from '../data/ninePillars.legacy';
import { PrismOfShifa } from './PrismOfShifa';

interface Props {
  lang: 'en' | 'ur';
>>>>>>> REPLACE
```

Block 2/5:
```tsx
<<<<<<< SEARCH
const VIEW_H = PAD * 2 + R * 2 + 1.5 * R * 2;

export const NineDimensionsHoneycomb: React.FC<Props> = ({ lang, onExplore }) => {
  const [view, setView] = useState<'honeycomb' | 'legacy'>('honeycomb');
  const [active, setActive] = useState(0);
  const dim = NINE_DIMENSIONS[active];
  const legacy = NINE_PILLARS.find((p) => p.id === dim.legacyPillarId);
=======
const VIEW_H = PAD * 2 + R * 2 + 1.5 * R * 2;

export const NineDimensionsHoneycomb: React.FC<Props> = ({ lang, onExplore }) => {
  // Views: Prism of Shifa (default) · Honeycomb · Classic 9 Pillars. None is discarded.
  const [view, setView] = useState<'prism' | 'honeycomb' | 'legacy'>('prism');
  const [active, setActive] = useState(0);
  const dim = NINE_DIMENSIONS[active];
  const legacy = NINE_PILLARS.find((p) => p.id === dim.legacyPillarId);
>>>>>>> REPLACE
```

Block 3/5:
```tsx
<<<<<<< SEARCH
        <h2 className="font-gazette text-xl font-bold text-stone-900">
          {lang === 'ur' ? 'صحت کی 9 جہتیں' : '9 Dimensions of Health'}
        </h2>
        <p className="text-lg text-emerald-900" dir="rtl" lang="ar" style={{ fontFamily: "'Amiri Quran', 'Amiri', serif" }}>
          {AN_NAHL.keyPhrase}
          <span className="text-xs text-stone-500 font-courier mx-2" dir="ltr">({AN_NAHL.keyPhraseRef})</span>
        </p>
      </div>

      {/* View toggle: honeycomb (new) and the classic 9 Pillars wheel (kept, never discarded) */}
      <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg" role="tablist" aria-label="Framework view">
        {(['honeycomb', 'legacy'] as const).map((v) => (
          <button
            key={v}
            type="button"
=======
        <h2 className="font-gazette text-xl font-bold text-stone-900">
          {lang === 'ur' ? 'صحت کی 9 جہتیں' : '9 Dimensions of Health'}
        </h2>
        {view !== 'prism' && (
          <p className="text-lg text-emerald-900" dir="rtl" lang="ar" style={{ fontFamily: "'Amiri Quran', 'Amiri', serif" }}>
            {AN_NAHL.keyPhrase}
            <span className="text-xs text-stone-500 font-courier mx-2" dir="ltr">({AN_NAHL.keyPhraseRef})</span>
          </p>
        )}
      </div>

      {/* View toggle: honeycomb (new) and the classic 9 Pillars wheel (kept, never discarded) */}
      <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg" role="tablist" aria-label="Framework view">
        {(['prism', 'honeycomb', 'legacy'] as const).map((v) => (
          <button
            key={v}
            type="button"
>>>>>>> REPLACE
```

Block 4/5:
```tsx
<<<<<<< SEARCH
              view === v ? 'bg-white text-stone-950 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {v === 'honeycomb' ? 'Honeycomb' : 'Classic 9 Pillars'}
          </button>
        ))}
      </div>

      {view === 'honeycomb' ? (
        <svg
          viewBox={`0 0 ${VIEW_W.toFixed(1)} ${VIEW_H.toFixed(1)}`}
          className="w-full max-w-[340px] h-auto select-none"
=======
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
>>>>>>> REPLACE
```

Block 5/5:
```tsx
<<<<<<< SEARCH
                <text x={x} y={y - 8} textAnchor="middle" className="font-courier" fontSize="12" fontWeight="700" fill={isActive ? '#FFFFFF' : '#14532D'}>
                  {String(d.id).padStart(2, '0')}
                </text>
                <text x={x} y={y + 10} textAnchor="middle" fontSize="9.5" fontWeight="600" fill={isActive ? '#FFFFFF' : '#292524'}>
                  {d.shortEn}
                </text>
              </g>
            );
=======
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
>>>>>>> REPLACE
```

### FILE 3/6 — `src/components/PrismOfShifa.tsx` — MODE: FULL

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

### FILE 4/6 — `src/data/nineDimensions.ts` — MODE: FULL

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

### FILE 5/6 — `src/theme/neon.css` — MODE: PATCH

Block 1/1:
```css
<<<<<<< SEARCH
  --crest-field: #05050A;
  --crest-gold: var(--neon-yellow);
  --crest-ink: var(--neon-green);

  color-scheme: dark;
}
=======
  --crest-field: #05050A;
  --crest-gold: var(--neon-yellow);
  --crest-ink: var(--neon-green);

  /* Prism of Shifa */
  --pos-light: #FFFFFF;
  --pos-text: #EDEDF5;
  --pos-text-2: #C3C3D6;
  --pos-muted: #8C8CA6;
  --pos-prism: #FFFFFF;
  --pos-node: #11111C;
  --pos-glass-hi: 0.16;
  --pos-glass-lo: 0.02;

  color-scheme: dark;
}
>>>>>>> REPLACE
```

### FILE 6/6 — `docs/aistudio-packs/PACK-06.md` — MODE: FULL

```markdown
# PACK-06 — Prism of Shifa: light from the Source, the body-prism, 7 neon rays = 9 Dimensions

Cut from commit `f4c8df0` → `eaa09f5` on 2026-11-29T21:26:05+00:00.
Net change: 4 files, +234 / −19 lines (computed by git).

| File | Action | Mode | +/− | Target SHA-256 (12) |
|---|---|---|---|---|
| src/components/NineDimensionsHoneycomb.tsx | modify | PATCH | +32/−10 | 46cd9767c7c5 |
| src/components/PrismOfShifa.tsx | create | FULL | +160/−0 | a2acf97b10d5 |
| src/data/nineDimensions.ts | modify | FULL | +32/−9 | cfe352d24d67 |
| src/theme/neon.css | modify | PATCH | +10/−0 | 298adbe636cf |

Real line-by-line net change: `node scripts/verify-pack.mjs PACK-06 --diff`, or the GitHub Action job summary. Verification: open the preview with `?verify=PACK-06`.
```

## REPORT CONTRACT (your final message, exactly this shape)
```
PACK PACK-06 — APPLIER SELF-REPORT (unverified until the verifier page is pasted below)
Files written as instructed: <list the FILE numbers you wrote, e.g. 1,2,3>
Files NOT written or only partly written: <list with the reason, or NONE>
PATCH blocks I could not locate: <file + block number, or NONE>
Edits I made that were NOT in this pack: <must be NONE; if not NONE, list every one>
Packages installed: <must be NONE>
Next step for the human: open the preview URL with ?verify=PACK-06 and paste the VERIFIER REPORT here.
Expected manifest seal: ab70242bcb8d
```
Rules: no percentages, no "all good", no hash values, no summary of features. Only the facts above.

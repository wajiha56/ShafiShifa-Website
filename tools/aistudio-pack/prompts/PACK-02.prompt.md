# AI STUDIO CHANGE PACK PACK-02 — 9 Dimensions of Health honeycomb (An-Nahl 16:68-69), classic 9 Pillars kept

Manifest seal: **d49492fb004e** · Base commit: `5e69447` · Files: 8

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
| 1 | src/dev/packs/PACK-02.json | create | FULL | manifest |
| 2 | index.html | modify | FULL | +1/−1 |
| 3 | src/App.tsx | modify | PATCH | +1/−1 |
| 4 | src/components/GatewayTicket.tsx | modify | PATCH | +12/−151 |
| 5 | src/components/NineDimensionsHoneycomb.tsx | create | FULL | +158/−0 |
| 6 | src/data/nineDimensions.ts | create | FULL | +56/−0 |
| 7 | src/data/ninePillars.legacy.ts | create | FULL | +25/−0 |
| 8 | docs/aistudio-packs/PACK-02.md | create | FULL | changelog |

<details><summary>diff: index.html</summary>

```diff
--- a/index.html
+++ b/index.html
@@ -22,7 +22,7 @@
     <link rel="apple-touch-icon" href="/logo-192.png" />
     <link rel="preconnect" href="https://fonts.googleapis.com" />
     <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
-    <link href="https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Newsreader:ital,opsz,wght@0,6..72,400..800;1,6..72,400..800&family=Noto+Nastaliq+Urdu:wght@400;700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&display=swap" rel="stylesheet" />
+    <link href="https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Newsreader:ital,opsz,wght@0,6..72,400..800;1,6..72,400..800&family=Noto+Nastaliq+Urdu:wght@400;700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&display=swap" rel="stylesheet" />
   </head>
   <body class="min-h-screen">
     <div id="root"></div>
```
</details>

## FILES

### FILE 1/8 — `src/dev/packs/PACK-02.json` — MODE: FULL

```json
{
  "packId": "PACK-02",
  "title": "9 Dimensions of Health honeycomb (An-Nahl 16:68-69), classic 9 Pillars kept",
  "baseCommit": "5e69447",
  "targetCommit": "8b41675",
  "createdAt": "2026-11-29T21:26:04+00:00",
  "files": [
    {"path":"index.html","action":"modify","baseSha256":"326468e5b3515e4102e0ec6091fb18ecd64bda0fe662cd2022a33cc02f4ae493","targetSha256":"4298b736f860355f32594f046b395db704140fab9f9165c30cad88849605184f","targetLines":41,"chunkHashes":["6834c37cc4","f79202f126"]},
    {"path":"src/App.tsx","action":"modify","baseSha256":"d9e58c67fd2451454982a1df52191bb43949d0a1bc9a204973478eb597c828ad","targetSha256":"2a705c8f316d11f74fdf9aa41cdb3323627577d5f967e220c2a080857703418e","targetLines":304,"chunkHashes":["43f46bfb0a","b7a79f450e","77598ddfb8","d283f94cd8","53c6a37824","f89907777b","e405615922","c1649f5587","487e6339f8","6c4e4dea8a","6ebd732f16","c46e46401a","8b8b6ff700"]},
    {"path":"src/components/GatewayTicket.tsx","action":"modify","baseSha256":"19fcba412a48547398fa53ee6fb0349e59dd6c887b10a10fb4f47ddb7f864dca","targetSha256":"eee082a6e236654c439720caa103de39dbd1ac7fcebc4d7bf843051e9581a1cc","targetLines":192,"chunkHashes":["b405271b7f","4b445f0c15","acfb0b1a94","8dfff1564f","08e639c37f","ff5f32d458","82435d522e","aefabd9bd2"]},
    {"path":"src/components/NineDimensionsHoneycomb.tsx","action":"create","baseSha256":null,"targetSha256":"6c4d07c261abf9e67523c89e52d7f20b226fb0f02048f6ec83dff41d72e09dc8","targetLines":158,"chunkHashes":["53d8bd09fa","2383be3445","83a7c778be","5e3aae5ded","447d577d05","b82983810a","ac9f2db8e2"]},
    {"path":"src/data/nineDimensions.ts","action":"create","baseSha256":null,"targetSha256":"25430b5eea8e9556d2961a794f0c2d8b346d4e6a821e419cbd2e7d90a048c175","targetLines":56,"chunkHashes":["2ea4f3bd50","da9d24e370","861161f2ee"]},
    {"path":"src/data/ninePillars.legacy.ts","action":"create","baseSha256":null,"targetSha256":"e062a479afe72690ac562842abc758a081a3aec275498d0834365aab4e12c689","targetLines":25,"chunkHashes":["7f778d1737"]},
    {"path":"docs/aistudio-packs/PACK-02.md","action":"create","baseSha256":null,"targetSha256":"735ae4eea65fd133355af2f5024f03409967aee1c42b9fd81f7f53f075621f7b","targetLines":15,"chunkHashes":["edf6a4118c"]}
  ]
}
```

### FILE 2/8 — `index.html` — MODE: FULL

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Shafi Shifa Medical Gazette | Doctors &amp; Healthcare in Gujranwala Division</title>
    <link rel="canonical" href="https://shafishifa.com/" />
    <meta name="description" content="The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy with flat Rs. 100 delivery, AI prescription verification, and ShafiGrow clinic management." />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://shafishifa.com/" />
    <meta property="og:site_name" content="Shafi Shifa" />
    <meta property="og:title" content="Shafi Shifa Medical Gazette" />
    <meta property="og:description" content="The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy with flat Rs. 100 delivery, AI prescription verification, and ShafiGrow clinic management." />
    <meta name="theme-color" content="#F6F1E7" />
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Shafi Shifa","alternateName":"Shafi Shifa Medical Gazette","url":"https://shafishifa.com/","logo":"https://shafishifa.com/logo-512.png","areaServed":"Gujranwala Division, Punjab, Pakistan"}</script>
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="Shafi Shifa" />
    <link rel="manifest" href="/manifest.json" />
    <link rel="icon" type="image/png" href="/logo-192.png" />
    <link rel="apple-touch-icon" href="/logo-192.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Newsreader:ital,opsz,wght@0,6..72,400..800;1,6..72,400..800&family=Noto+Nastaliq+Urdu:wght@400;700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&display=swap" rel="stylesheet" />
  </head>
  <body class="min-h-screen">
    <div id="root"></div>
    <noscript>
      <h1>Shafi Shifa Medical Gazette</h1>
      <p>Healthcare directory for Gujranwala Division. Please enable JavaScript to use the interactive directory.</p>
      <nav aria-label="Site">
        <a href="/medical-disclaimer">Medical Disclaimer</a> ·
        <a href="/privacy-policy">Privacy Policy</a> ·
        <a href="/terms">Terms</a> ·
        <a href="/contact">Contact</a>
      </nav>
    </noscript>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### FILE 3/8 — `src/App.tsx` — MODE: PATCH

Block 1/1:
```tsx
<<<<<<< SEARCH
          </main>
        ) : (
          <main className="space-y-16 sm:space-y-20">
            {/* Hero: Gujranwala Divisional Healthcare Corridor & Medical Heritage + 9 Pillars of Health Wheel + Gate of Gujranwala VIP Gateway Bar */}
            <GatewayTicket
              lang={lang}
              onSelectGateway={(gwId) => setActiveGateway(gwId)}
=======
          </main>
        ) : (
          <main className="space-y-16 sm:space-y-20">
            {/* Hero: Gujranwala Divisional Healthcare Corridor & Medical Heritage + 9 Dimensions of Health Honeycomb + Gate of Gujranwala VIP Gateway Bar */}
            <GatewayTicket
              lang={lang}
              onSelectGateway={(gwId) => setActiveGateway(gwId)}
>>>>>>> REPLACE
```

### FILE 4/8 — `src/components/GatewayTicket.tsx` — MODE: PATCH

Block 1/6:
```tsx
<<<<<<< SEARCH
import React, { useState } from 'react';
import {
  ArrowRight,
  Pill,
=======
import React from 'react';
import {
  ArrowRight,
  Pill,
>>>>>>> REPLACE
```

Block 2/6:
```tsx
<<<<<<< SEARCH
  ShieldCheck,
  UserPlus,
} from 'lucide-react';

interface HeroCorridorProps {
  lang: 'en' | 'ur';
=======
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { NineDimensionsHoneycomb } from './NineDimensionsHoneycomb';

interface HeroCorridorProps {
  lang: 'en' | 'ur';
>>>>>>> REPLACE
```

Block 3/6:
```tsx
<<<<<<< SEARCH
  onOpenDoctorPass: () => void;
}

interface HealthPillar {
  id: number;
  titleEn: string;
  titleUr: string;
  focus: string;
  gatewayTarget: string;
  color: string;
}

const NINE_PILLARS: HealthPillar[] = [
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

export const GatewayTicket: React.FC<HeroCorridorProps> = ({
  lang,
  onSelectGateway,
  onOpenCivilianPass,
  onOpenDoctorPass,
}) => {
  const [activePillarIndex, setActivePillarIndex] = useState(0);
  const activePillar = NINE_PILLARS[activePillarIndex];

  const vipGateways = [
    {
=======
  onOpenDoctorPass: () => void;
}

export const GatewayTicket: React.FC<HeroCorridorProps> = ({
  lang,
  onSelectGateway,
  onOpenCivilianPass,
  onOpenDoctorPass,
}) => {

  const vipGateways = [
    {
>>>>>>> REPLACE
```

Block 4/6:
```tsx
<<<<<<< SEARCH
    },
  ];

  // Geometry for 9-pillar SVG radial wheel
  const cx = 170;
  const cy = 170;
  const rOuter = 148;
  const rInner = 54;

  const polarToCartesian = (angleDeg: number, radius: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  return (
    <section id="hero-corridor" className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 space-y-6">
      {/* Broadsheet Masthead Strip */}
=======
    },
  ];

  return (
    <section id="hero-corridor" className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 space-y-6">
      {/* Broadsheet Masthead Strip */}
>>>>>>> REPLACE
```

Block 5/6:
```tsx
<<<<<<< SEARCH
        </div>
      </div>

      {/* Main Hero: Corridor & Heritage + 9 Pillars of Health Wheel */}
      <div className="rounded-2xl border border-stone-300 bg-white p-6 sm:p-10 shadow-sm">
        <div className="grid gap-10 lg:grid-cols-12 items-center">
          {/* Left Editorial Column */}
=======
        </div>
      </div>

      {/* Main Hero: Corridor & Heritage + 9 Dimensions of Health honeycomb */}
      <div className="rounded-2xl border border-stone-300 bg-white p-6 sm:p-10 shadow-sm">
        <div className="grid gap-10 lg:grid-cols-12 items-center">
          {/* Left Editorial Column */}
>>>>>>> REPLACE
```

Block 6/6:
```tsx
<<<<<<< SEARCH
            </div>
          </div>

          {/* Right Column: Interactive "9 Pillars of Health" Wheel */}
          <div className="lg:col-span-5 flex flex-col items-center space-y-4">
            <div className="text-center">
              <div className="text-xs font-semibold uppercase tracking-widest text-amber-800">
                Interactive Holistic Framework
              </div>
              <h2 className="font-gazette text-xl font-bold text-stone-900">
                9 Pillars of Health
              </h2>
            </div>

            <div className="relative w-full max-w-[340px]">
              <svg
                viewBox="0 0 340 340"
                className="w-full h-auto select-none"
                role="img"
                aria-label="9 Pillars of Health Interactive Wheel"
              >
                {NINE_PILLARS.map((pillar, idx) => {
                  const slice = 360 / NINE_PILLARS.length;
                  const startAngle = idx * slice;
                  const endAngle = startAngle + slice - 2;
                  const midAngle = startAngle + slice / 2;

                  const p1 = polarToCartesian(startAngle, rOuter);
                  const p2 = polarToCartesian(endAngle, rOuter);
                  const p3 = polarToCartesian(endAngle, rInner);
                  const p4 = polarToCartesian(startAngle, rInner);
                  const labelPos = polarToCartesian(midAngle, (rOuter + rInner) / 2);

                  const isActive = idx === activePillarIndex;
                  const pathD = [
                    `M ${p1.x} ${p1.y}`,
                    `A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y}`,
                    `L ${p3.x} ${p3.y}`,
                    `A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y}`,
                    'Z',
                  ].join(' ');

                  return (
                    <g
                      key={pillar.id}
                      onClick={() => setActivePillarIndex(idx)}
                      className="cursor-pointer transition-opacity"
                    >
                      <path
                        d={pathD}
                        fill={isActive ? pillar.color : '#FAF7F0'}
                        stroke={isActive ? pillar.color : '#D6CEBE'}
                        strokeWidth={isActive ? 2 : 1.25}
                      />
                      <text
                        x={labelPos.x}
                        y={labelPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="text-[12px] font-bold font-courier"
                        fill={isActive ? '#FFFFFF' : '#292524'}
                      >
                        {String(pillar.id).padStart(2, '0')}
                      </text>
                    </g>
                  );
                })}

                {/* Center Medallion */}
                <circle cx={cx} cy={cy} r={rInner - 4} fill="#FFFFFF" stroke="#D6CEBE" strokeWidth="1.5" />
                <text
                  x={cx}
                  y={cy - 8}
                  textAnchor="middle"
                  className="text-[11px] font-bold uppercase"
                  fill="#14532D"
                >
                  9 Pillars
                </text>
                <text
                  x={cx}
                  y={cy + 9}
                  textAnchor="middle"
                  className="text-[10px] font-medium"
                  fill="#57534E"
                >
                  of Health
                </text>
              </svg>
            </div>

            {/* Active Pillar Details Box */}
            <div className="w-full rounded-xl border border-stone-200 bg-[#FAF7F0] p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-courier font-bold text-emerald-900">
                  Pillar {String(activePillar.id).padStart(2, '0')} of 09
                </span>
                <button
                  onClick={() => {
                    onSelectGateway(activePillar.gatewayTarget);
                    document.getElementById('gateways')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-xs font-semibold text-amber-800 hover:underline"
                >
                  Explore Service →
                </button>
              </div>
              <div className="font-gazette font-bold text-base text-stone-900">
                {activePillar.titleEn}
              </div>
              <div className="font-urdu text-sm text-emerald-900" dir="rtl">
                {activePillar.titleUr}
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">{activePillar.focus}</p>
            </div>
          </div>
        </div>
      </div>
=======
            </div>
          </div>

          {/* Right Column: 9 Dimensions of Health honeycomb (classic 9 Pillars kept behind a toggle) */}
          <div className="lg:col-span-5">
            <NineDimensionsHoneycomb
              lang={lang}
              onExplore={(target) => {
                onSelectGateway(target);
                document.getElementById('gateways')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          </div>
        </div>
      </div>
>>>>>>> REPLACE
```

### FILE 5/8 — `src/components/NineDimensionsHoneycomb.tsx` — MODE: FULL

```tsx
import React, { useState } from 'react';
import { NINE_DIMENSIONS, AN_NAHL, TRADITIONAL_WISDOM_NOTE } from '../data/nineDimensions';
import { NINE_PILLARS } from '../data/ninePillars.legacy';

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
  const [view, setView] = useState<'honeycomb' | 'legacy'>('honeycomb');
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
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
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
                <text x={x} y={y + 10} textAnchor="middle" fontSize="9.5" fontWeight="600" fill={isActive ? '#FFFFFF' : '#292524'}>
                  {d.shortEn}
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
        <p className="text-[10px] text-stone-500 italic pt-1 border-t border-stone-200">{TRADITIONAL_WISDOM_NOTE}</p>
      </div>
    </div>
  );
};
```

### FILE 6/8 — `src/data/nineDimensions.ts` — MODE: FULL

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
  wisdomEn: string;       // traditional wisdom layer (general statement, no verse claimed)
  clinicalEn: string;     // modern clinical layer (from the legacy pillar)
  legacyPillarId: number;
  gatewayTarget: string;
  color: string;
}

const pillar = (id: number) => NINE_PILLARS.find((p) => p.id === id)!;

export const NINE_DIMENSIONS: HealthDimension[] = [
  { id: 1, titleEn: 'Physical & Somatic', titleUr: 'جسمانی صحت', shortEn: 'Physical', wisdomEn: 'The body is a trust (amanah) to be cared for.', clinicalEn: pillar(1).focus, legacyPillarId: 1, gatewayTarget: pillar(1).gatewayTarget, color: '#14532D' },
  { id: 2, titleEn: 'Nutritional', titleUr: 'غذائی صحت', shortEn: 'Nutrition', wisdomEn: 'Honey, "a drink of varying colours, in which there is healing" (An-Nahl 16:69), and wholesome food.', clinicalEn: pillar(5).focus, legacyPillarId: 5, gatewayTarget: pillar(5).gatewayTarget, color: '#92400E' },
  { id: 3, titleEn: 'Mental & Emotional', titleUr: 'ذہنی و جذباتی صحت', shortEn: 'Mind', wisdomEn: 'Tranquillity of the heart and a settled mind.', clinicalEn: pillar(4).focus, legacyPillarId: 4, gatewayTarget: pillar(4).gatewayTarget, color: '#1E3A8A' },
  { id: 4, titleEn: 'Spiritual & Ethical', titleUr: 'روحانی و اخلاقی صحت', shortEn: 'Spirit', wisdomEn: 'Healing sought with remembrance, gratitude and honest dealing.', clinicalEn: pillar(9).focus, legacyPillarId: 9, gatewayTarget: pillar(9).gatewayTarget, color: '#78350F' },
  { id: 5, titleEn: 'Family, Maternal & Child', titleUr: 'خاندان، زچہ و بچہ', shortEn: 'Family', wisdomEn: 'Mercy and care within the household, first for mothers and children.', clinicalEn: pillar(2).focus, legacyPillarId: 2, gatewayTarget: pillar(2).gatewayTarget, color: '#0F766E' },
  { id: 6, titleEn: 'Functional & Rehabilitative', titleUr: 'جسمانی بحالی', shortEn: 'Rehab', wisdomEn: 'Strength restored after weakness.', clinicalEn: pillar(6).focus, legacyPillarId: 6, gatewayTarget: pillar(6).gatewayTarget, color: '#166534' },
  { id: 7, titleEn: 'Environmental', titleUr: 'ماحولیاتی صحت', shortEn: 'Environment', wisdomEn: 'Stewardship of clean air, water and earth.', clinicalEn: pillar(7).focus, legacyPillarId: 7, gatewayTarget: pillar(7).gatewayTarget, color: '#B45309' },
  { id: 8, titleEn: 'Social & Community', titleUr: 'سماجی صحت', shortEn: 'Community', wisdomEn: 'Like the hive, each member serves the whole community.', clinicalEn: pillar(8).focus, legacyPillarId: 8, gatewayTarget: pillar(8).gatewayTarget, color: '#3F6212' },
  { id: 9, titleEn: 'Acute & Protective', titleUr: 'ہنگامی و حفاظتی صحت', shortEn: 'Protection', wisdomEn: 'Preserving a life is a duty of the highest order.', clinicalEn: pillar(3).focus, legacyPillarId: 3, gatewayTarget: pillar(3).gatewayTarget, color: '#9A3412' },
];

export const TRADITIONAL_WISDOM_NOTE =
  'Traditional wisdom is shown for reflection. It is not a substitute for advice from a PMDC-registered doctor.';
```

### FILE 7/8 — `src/data/ninePillars.legacy.ts` — MODE: FULL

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

### FILE 8/8 — `docs/aistudio-packs/PACK-02.md` — MODE: FULL

```markdown
# PACK-02 — 9 Dimensions of Health honeycomb (An-Nahl 16:68-69), classic 9 Pillars kept

Cut from commit `5e69447` → `8b41675` on 2026-11-29T21:26:04+00:00.
Net change: 6 files, +253 / −153 lines (computed by git).

| File | Action | Mode | +/− | Target SHA-256 (12) |
|---|---|---|---|---|
| index.html | modify | FULL | +1/−1 | 4298b736f860 |
| src/App.tsx | modify | PATCH | +1/−1 | 2a705c8f316d |
| src/components/GatewayTicket.tsx | modify | PATCH | +12/−151 | eee082a6e236 |
| src/components/NineDimensionsHoneycomb.tsx | create | FULL | +158/−0 | 6c4d07c261ab |
| src/data/nineDimensions.ts | create | FULL | +56/−0 | 25430b5eea8e |
| src/data/ninePillars.legacy.ts | create | FULL | +25/−0 | e062a479afe7 |

Real line-by-line net change: `node scripts/verify-pack.mjs PACK-02 --diff`, or the GitHub Action job summary. Verification: open the preview with `?verify=PACK-02`.
```

## REPORT CONTRACT (your final message, exactly this shape)
```
PACK PACK-02 — APPLIER SELF-REPORT (unverified until the verifier page is pasted below)
Files written as instructed: <list the FILE numbers you wrote, e.g. 1,2,3>
Files NOT written or only partly written: <list with the reason, or NONE>
PATCH blocks I could not locate: <file + block number, or NONE>
Edits I made that were NOT in this pack: <must be NONE; if not NONE, list every one>
Packages installed: <must be NONE>
Next step for the human: open the preview URL with ?verify=PACK-02 and paste the VERIFIER REPORT here.
Expected manifest seal: d49492fb004e
```
Rules: no percentages, no "all good", no hash values, no summary of features. Only the facts above.

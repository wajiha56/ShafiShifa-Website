# AI STUDIO CHANGE PACK PACK-01 — Brand hygiene, Gazette tokens, dismissible 1122 banner, 6-Stage Hospital Flow

Manifest seal: **fe7820df9a26** · Base commit: `d777ea0` · Files: 10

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
| 1 | src/dev/packs/PACK-01.json | create | FULL | manifest |
| 2 | index.html | modify | FULL | +2/−2 |
| 3 | public/manifest.json | modify | FULL | +3/−3 |
| 4 | src/App.tsx | modify | PATCH | +1/−1 |
| 5 | src/components/GatewayTicket.tsx | modify | PATCH | +5/−5 |
| 6 | src/components/SparkPremiumGatewayConsole.tsx | modify | PATCH | +40/−9 |
| 7 | src/components/TopPrayerBanner.tsx | modify | FULL | +44/−4 |
| 8 | src/data/departments.ts | modify | PATCH | +4/−1 |
| 9 | src/index.css | modify | FULL | +46/−0 |
| 10 | docs/aistudio-packs/PACK-01.md | create | FULL | changelog |

<details><summary>diff: index.html</summary>

```diff
--- a/index.html
+++ b/index.html
@@ -5,12 +5,12 @@
     <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
     <title>Shafi Shifa Medical Gazette | Doctors &amp; Healthcare in Gujranwala Division</title>
     <link rel="canonical" href="https://shafishifa.com/" />
-    <meta name="description" content="The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShifaPharm online pharmacy with flat Rs. 100 delivery, AI prescription verification, and ShafiGrow clinic management." />
+    <meta name="description" content="The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy with flat Rs. 100 delivery, AI prescription verification, and ShafiGrow clinic management." />
     <meta property="og:type" content="website" />
     <meta property="og:url" content="https://shafishifa.com/" />
     <meta property="og:site_name" content="Shafi Shifa" />
     <meta property="og:title" content="Shafi Shifa Medical Gazette" />
-    <meta property="og:description" content="The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShifaPharm online pharmacy with flat Rs. 100 delivery, AI prescription verification, and ShafiGrow clinic management." />
+    <meta property="og:description" content="The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy with flat Rs. 100 delivery, AI prescription verification, and ShafiGrow clinic management." />
     <meta name="theme-color" content="#F6F1E7" />
     <script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Shafi Shifa","alternateName":"Shafi Shifa Medical Gazette","url":"https://shafishifa.com/","logo":"https://shafishifa.com/logo-512.png","areaServed":"Gujranwala Division, Punjab, Pakistan"}</script>
     <meta name="mobile-web-app-capable" content="yes" />
```
</details>

<details><summary>diff: public/manifest.json</summary>

```diff
--- a/public/manifest.json
+++ b/public/manifest.json
@@ -1,11 +1,11 @@
 {
   "name": "Shafi Shifa Medical Gazette",
   "short_name": "ShafiShifa",
-  "description": "The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShifaPharm online pharmacy, and AI triage.",
+  "description": "The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy, and AI triage.",
   "start_url": "/",
   "display": "standalone",
-  "background_color": "#010612",
-  "theme_color": "#010612",
+  "background_color": "#F6F1E7",
+  "theme_color": "#F6F1E7",
   "icons": [
     {
       "src": "/logo-192.png",
```
</details>

<details><summary>diff: src/components/TopPrayerBanner.tsx</summary>

```diff
--- a/src/components/TopPrayerBanner.tsx
+++ b/src/components/TopPrayerBanner.tsx
@@ -1,9 +1,37 @@
-import React from 'react';
-import { PhoneCall, AlertTriangle } from 'lucide-react';
+import React, { useState } from 'react';
+import { PhoneCall, AlertTriangle, X } from 'lucide-react';
 
-export const TopPrayerBanner: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
+const DISMISS_KEY = 'ss_emergency_banner_dismissed';
+
+function wasDismissed(): boolean {
+  try {
+    return sessionStorage.getItem(DISMISS_KEY) === '1';
+  } catch {
+    return false;
+  }
+}
+
+/** Rescue 1122 emergency notice. Dismissal lasts for this browser session only. */
+export const EmergencyBanner: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
+  const [hidden, setHidden] = useState<boolean>(wasDismissed);
+
+  if (hidden) return null;
+
+  const dismiss = () => {
+    try {
+      sessionStorage.setItem(DISMISS_KEY, '1');
+    } catch {
+      /* storage unavailable: hide for this render only */
+    }
+    setHidden(true);
+  };
+
   return (
-    <div className="sticky top-0 z-50 bg-[#B91C1C] text-white border-b border-red-900/30">
+    <div
+      role="region"
+      aria-label="Medical Emergency Notice"
+      className="sticky top-0 z-50 bg-[#B91C1C] text-white border-b border-red-900/30"
+    >
       <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-3 text-xs">
         <div className="flex items-center gap-2.5 min-w-0">
           <AlertTriangle className="w-4 h-4 text-amber-200 shrink-0" />
@@ -25,8 +53,20 @@
             <PhoneCall className="w-3.5 h-3.5" />
             <span>Rescue 1122</span>
           </a>
+          <button
+            type="button"
+            onClick={dismiss}
+            className="p-1 rounded hover:bg-red-800 transition-colors"
+            title={lang === 'ur' ? 'بند کریں' : 'Dismiss emergency notice'}
+            aria-label="Dismiss emergency notice"
+          >
+            <X className="w-4 h-4" />
+          </button>
         </div>
       </div>
     </div>
   );
 };
+
+/** @deprecated old name kept so existing imports keep working. Use EmergencyBanner. */
+export const TopPrayerBanner = EmergencyBanner;
```
</details>

<details><summary>diff: src/index.css</summary>

```diff
--- a/src/index.css
+++ b/src/index.css
@@ -1,4 +1,25 @@
 @import "tailwindcss";
+
+/* Shafi Shifa Medical Gazette design tokens (Tailwind v4).
+   Use as bg-parchment, text-ink, border-gold, font-gazette, font-courier, etc. */
+@theme {
+  --color-parchment: #F6F1E7;
+  --color-parchment-surface: #FAF7F0;
+  --color-ink: #1C1917;
+  --color-gold: #D4AF37;
+  --color-gold-antique: #C5A059;
+  --color-gold-deep: #996515;
+  --color-hairline: #D6CEBE;
+  --color-rescue: #B91C1C;
+  --color-heritage-maroon: #9C2B1F;
+  --color-heritage-teal: #0F6E6E;
+
+  --font-gazette: "Playfair Display", "Newsreader", Georgia, serif;
+  --font-news: "Newsreader", Georgia, serif;
+  --font-urdu: "Noto Nastaliq Urdu", serif;
+  --font-sans: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
+  --font-courier: "Courier Prime", ui-monospace, monospace;
+}
 
 @layer base {
   html {
@@ -10,9 +31,12 @@
     color: #1C1917;
     font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
     -webkit-font-smoothing: antialiased;
+    /* faint newsprint grain */
+    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.035'/%3E%3C/svg%3E");
   }
 }
 
+/* Existing helpers: kept unchanged for backwards compatibility */
 .font-urdu {
   font-family: 'Noto Nastaliq Urdu', serif;
   line-height: 2.1;
@@ -25,3 +49,25 @@
 .font-courier {
   font-family: 'Courier Prime', ui-monospace, monospace;
 }
+
+/* Broadsheet rules and vintage gold-bordered card */
+.hairline {
+  border-color: #D6CEBE;
+}
+
+.rule-double {
+  border-top: 3px double #C5A059;
+}
+
+.gold-card {
+  background-color: #FAF7F0;
+  border: 1px solid rgba(212, 175, 55, 0.6);
+  border-radius: 0.75rem;
+  box-shadow: inset 0 0 0 3px #FAF7F0, inset 0 0 0 4px rgba(212, 175, 55, 0.45);
+}
+
+@media (prefers-reduced-motion: reduce) {
+  html {
+    scroll-behavior: auto;
+  }
+}
```
</details>

## FILES

### FILE 1/10 — `src/dev/packs/PACK-01.json` — MODE: FULL

```json
{
  "packId": "PACK-01",
  "title": "Brand hygiene, Gazette tokens, dismissible 1122 banner, 6-Stage Hospital Flow",
  "baseCommit": "d777ea0",
  "targetCommit": "5c124e5",
  "createdAt": "2026-11-29T21:26:03+00:00",
  "files": [
    {"path":"index.html","action":"modify","baseSha256":"443a1287d8faf3a45eb57b56da3339964d7f7427e428c355bef38a9f14d61dfc","targetSha256":"326468e5b3515e4102e0ec6091fb18ecd64bda0fe662cd2022a33cc02f4ae493","targetLines":41,"chunkHashes":["82c9715828","f79202f126"]},
    {"path":"public/manifest.json","action":"modify","baseSha256":"eefadc10e7c7595e38bb7f417752b1f22cb5a440563fc57d6b7ee5b6e20be8bf","targetSha256":"57b8871def117a637cb215d3ac4f867da5cd6dc4a183cf6089bf26e47abaef9e","targetLines":21,"chunkHashes":["47b1c595ec"]},
    {"path":"src/App.tsx","action":"modify","baseSha256":"e326b173efed9156060f0414e0ab15fd5c467449eed9324a5f68fededd2a3e19","targetSha256":"d9e58c67fd2451454982a1df52191bb43949d0a1bc9a204973478eb597c828ad","targetLines":304,"chunkHashes":["43f46bfb0a","b7a79f450e","77598ddfb8","d283f94cd8","53c6a37824","f89907777b","e405615922","c1649f5587","393efb175c","6c4e4dea8a","6ebd732f16","c46e46401a","8b8b6ff700"]},
    {"path":"src/components/GatewayTicket.tsx","action":"modify","baseSha256":"e02ab8dd2f825018514797f06e53b089d4942d2800a02ef0c77ef5192b331150","targetSha256":"19fcba412a48547398fa53ee6fb0349e59dd6c887b10a10fb4f47ddb7f864dca","targetLines":331,"chunkHashes":["0901f6396d","9afcfe5240","f07b9bf149","b11ee897e0","1aa73c4a95","d0417bea13","f3251193aa","ad4875740c","92290e7738","07303bd030","93404bb80e","e62b3e40f4","161d729dfe","6f0dae21f5"]},
    {"path":"src/components/SparkPremiumGatewayConsole.tsx","action":"modify","baseSha256":"798cd133fc29b67f22017ac57565fb49a2aa12392520c3e26944b4dea8731fa1","targetSha256":"ad0f9c18799d923ced7b590b00470bacda69c7891d24b7a8863b2f0d45b4780d","targetLines":478,"chunkHashes":["fbf004ec61","d427949110","8042e4bc9d","0d6b67415c","bba366de17","124d0adf47","691e3acf87","0bb9bd5ffc","fa4882fc3f","fc88700f7e","decad700a6","486cdca6c4","42b65b74ac","eeb31c24ed","4adc26a87d","5cb041a905","120031aee0","b83f4060ce","43169f16df","2ede1edb4a"]},
    {"path":"src/components/TopPrayerBanner.tsx","action":"modify","baseSha256":"31dc1413db8956b4bcbafe7965a981056fd874cc96b90c27f18e4218cf370550","targetSha256":"bda613b75e9e20e87078f9a294ba9d828371d9257e6be2bcf8ea2eb4be6c9c01","targetLines":72,"chunkHashes":["785c839309","231b3cc28f","662726d9c2"]},
    {"path":"src/data/departments.ts","action":"modify","baseSha256":"1be2ee6dff3e001a2fc21a6453ede3ce0983d69baa38e43df10366bccfd5c271","targetSha256":"c6e6324da339a09e1814fd632f6121f2197e3aa19cf1da60e93d9f36b309621b","targetLines":257,"chunkHashes":["4f30f6eb2e","cfd909e864","4126d27b86","a660bf437f","fda0ab7cb4","1f950975e1","4607bddffb","05ea5224fb","11dc0210be","91112711ca","3aacb0e6a2"]},
    {"path":"src/index.css","action":"modify","baseSha256":"28fdb00338925c9d10110932db06079e77027fb13d71f69d0358e9ac515e8e04","targetSha256":"8462038348c723a0aa96c592c65f58d3d931aa8d1acc6d535ae5d23086360961","targetLines":73,"chunkHashes":["f4b2ad3529","887ceea567","6d9223ea7e"]},
    {"path":"docs/aistudio-packs/PACK-01.md","action":"create","baseSha256":null,"targetSha256":"a121df45e8488295ec854ee6d42ed7ec8384142d07f90411425361e85ad5d908","targetLines":17,"chunkHashes":["d125a0a602"]}
  ]
}
```

### FILE 2/10 — `index.html` — MODE: FULL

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
    <link href="https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Newsreader:ital,opsz,wght@0,6..72,400..800;1,6..72,400..800&family=Noto+Nastaliq+Urdu:wght@400;700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&display=swap" rel="stylesheet" />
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

### FILE 3/10 — `public/manifest.json` — MODE: FULL

```json
{
  "name": "Shafi Shifa Medical Gazette",
  "short_name": "ShafiShifa",
  "description": "The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy, and AI triage.",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#F6F1E7",
  "theme_color": "#F6F1E7",
  "icons": [
    {
      "src": "/logo-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/logo-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### FILE 4/10 — `src/App.tsx` — MODE: PATCH

Block 1/1:
```tsx
<<<<<<< SEARCH
              onBookDoctor={(doctor, dept) => setBookingTarget({ doctor, dept })}
            />

            {/* Medical Services, ShafiPharm Express, Allied Health, 5-Stage Flow, AI Matchmaker */}
            <SparkPremiumGatewayConsole
              lang={lang}
              activeGateway={activeGateway}
=======
              onBookDoctor={(doctor, dept) => setBookingTarget({ doctor, dept })}
            />

            {/* Medical Services, ShafiPharm Express, Allied Health, 6-Stage Flow, AI Matchmaker */}
            <SparkPremiumGatewayConsole
              lang={lang}
              activeGateway={activeGateway}
>>>>>>> REPLACE
```

### FILE 5/10 — `src/components/GatewayTicket.tsx` — MODE: PATCH

Block 1/4:
```tsx
<<<<<<< SEARCH
  { id: 2, titleEn: 'Maternal & Child Health', titleUr: 'زچہ و بچہ اور اطفال', focus: '24/7 female obstetrics, pediatrics, neonatology, and safe delivery.', gatewayTarget: 'directory', color: '#0F766E' },
  { id: 3, titleEn: 'Surgical & Trauma', titleUr: 'سرجری و ایمرجنسی ٹراما', focus: 'Orthopedics, laparoscopic surgery, neurosurgery, and Rescue 1122 corridors.', gatewayTarget: 'flow', color: '#9A3412' },
  { id: 4, titleEn: 'Mental & Behavioral', titleUr: 'ذہنی و نفسیاتی صحت', focus: 'Compassionate psychiatric consultations, sleep care, and counseling.', gatewayTarget: 'matchmaker', color: '#1E3A8A' },
  { id: 5, titleEn: 'ShafiPharm & Diagnostics', titleUr: 'شفا فارم و لیبارٹریز', focus: '50%-subsidized clinical hardware, DRAP medicines, and flat Rs. 100 delivery.', gatewayTarget: 'shafipharm', color: '#92400E' },
  { id: 6, titleEn: 'Allied Rehabilitation', titleUr: 'فزیوتھراپی و بحالی', focus: '22+ AHPC disciplines including DPT, clinical nutrition, and speech therapy.', gatewayTarget: 'allied', color: '#166534' },
  { id: 7, titleEn: 'Preventive & AQI Shield', titleUr: 'انسدادِ وبا و سموگ تحفظ', focus: 'Dengue fever monitoring, smog AQI respiratory advisories, and immunization.', gatewayTarget: 'matchmaker', color: '#B45309' },
  { id: 8, titleEn: 'Regional UC Network', titleUr: '166 یونین کونسلز نیٹ ورک', focus: '36 Gujranwala city nodes across East, West, North, and neighbor tehsils.', gatewayTarget: 'nodes', color: '#3F6212' },
=======
  { id: 2, titleEn: 'Maternal & Child Health', titleUr: 'زچہ و بچہ اور اطفال', focus: '24/7 female obstetrics, pediatrics, neonatology, and safe delivery.', gatewayTarget: 'directory', color: '#0F766E' },
  { id: 3, titleEn: 'Surgical & Trauma', titleUr: 'سرجری و ایمرجنسی ٹراما', focus: 'Orthopedics, laparoscopic surgery, neurosurgery, and Rescue 1122 corridors.', gatewayTarget: 'flow', color: '#9A3412' },
  { id: 4, titleEn: 'Mental & Behavioral', titleUr: 'ذہنی و نفسیاتی صحت', focus: 'Compassionate psychiatric consultations, sleep care, and counseling.', gatewayTarget: 'matchmaker', color: '#1E3A8A' },
  { id: 5, titleEn: 'ShafiPharm & Diagnostics', titleUr: 'شافی فارم و لیبارٹریز', focus: '50%-subsidized clinical hardware, DRAP medicines, and flat Rs. 100 delivery.', gatewayTarget: 'shafipharm', color: '#92400E' },
  { id: 6, titleEn: 'Allied Rehabilitation', titleUr: 'فزیوتھراپی و بحالی', focus: '22+ AHPC disciplines including DPT, clinical nutrition, and speech therapy.', gatewayTarget: 'allied', color: '#166534' },
  { id: 7, titleEn: 'Preventive & AQI Shield', titleUr: 'انسدادِ وبا و سموگ تحفظ', focus: 'Dengue fever monitoring, smog AQI respiratory advisories, and immunization.', gatewayTarget: 'matchmaker', color: '#B45309' },
  { id: 8, titleEn: 'Regional UC Network', titleUr: '166 یونین کونسلز نیٹ ورک', focus: '36 Gujranwala city nodes across East, West, North, and neighbor tehsils.', gatewayTarget: 'nodes', color: '#3F6212' },
>>>>>>> REPLACE
```

Block 2/4:
```tsx
<<<<<<< SEARCH
  const vipGateways = [
    {
      id: 'shafipharm',
      label: lang === 'ur' ? 'شفا فارم ایکسپریس' : 'ShafiPharm Express',
      meta: '50% Subsidy · Rs. 100 Delivery',
      icon: Pill,
    },
=======
  const vipGateways = [
    {
      id: 'shafipharm',
      label: lang === 'ur' ? 'شافی فارم ایکسپریس' : 'ShafiPharm Express',
      meta: '50% Subsidy · Rs. 100 Delivery',
      icon: Pill,
    },
>>>>>>> REPLACE
```

Block 3/4:
```tsx
<<<<<<< SEARCH
    },
    {
      id: 'flow',
      label: lang === 'ur' ? '5 مراحل ہسپتال فلو' : '5-Stage Hospital Flow',
      meta: 'Intake to Doorstep Exit',
      icon: GitBranch,
    },
    {
=======
    },
    {
      id: 'flow',
      label: lang === 'ur' ? '6 مراحل ہسپتال فلو' : '6-Stage Hospital Flow',
      meta: 'Intake → Day 14 Recovery',
      icon: GitBranch,
    },
    {
>>>>>>> REPLACE
```

Block 4/4:
```tsx
<<<<<<< SEARCH
          <span className="tabular-nums">166 Union Councils</span>
        </div>
        <div className="flex items-center gap-3 font-courier text-stone-700">
          <span>PMDC &amp; PHCC Aligned</span>
          <span aria-hidden="true">·</span>
          <span>Honeybee Code Studio</span>
        </div>
=======
          <span className="tabular-nums">166 Union Councils</span>
        </div>
        <div className="flex items-center gap-3 font-courier text-stone-700">
          <span>PMDC &amp; PHC Aligned</span>
          <span aria-hidden="true">·</span>
          <span>Honeybee Code Studio</span>
        </div>
>>>>>>> REPLACE
```

### FILE 6/10 — `src/components/SparkPremiumGatewayConsole.tsx` — MODE: PATCH

Block 1/6:
```tsx
<<<<<<< SEARCH
  Send,
} from 'lucide-react';
import {
  SHIFA_PHARM_CATALOG,
  ALLIED_HEALTH_DISCIPLINES,
  ALL_DEPARTMENTS,
  type PharmacyProduct,
=======
  Send,
} from 'lucide-react';
import {
  SHAFIPHARM_CATALOG,
  ALLIED_HEALTH_DISCIPLINES,
  ALL_DEPARTMENTS,
  type PharmacyProduct,
>>>>>>> REPLACE
```

Block 2/6:
```tsx
<<<<<<< SEARCH
  onBookDoctor: (doc: DoctorProfile, dept: ClinicalDepartment) => void;
}

const FIVE_STAGES = [
  { stage: '01', title: 'UC-Zonal Intake & AI Triage', detail: 'Voice or text symptom intake matched to your Union Council node.' },
  { stage: '02', title: 'PMDC Specialist Consultation', detail: 'Verified junior review & senior consultant escalation.' },
  { stage: '03', title: 'Allied Diagnostics & IPD/OPD', detail: 'Lab sampling, imaging, and hospital ward coordination.' },
  { stage: '04', title: 'In-Lounge Observation & Rehab', detail: 'DPT physiotherapy, nutrition, and vitals telemetry.' },
  { stage: '05', title: 'Discharge & Doorstep Express', detail: 'Digital summary + ShafiPharm flat Rs. 100 doorstep delivery.' },
];

export const SparkPremiumGatewayConsole: React.FC<ConsoleProps> = ({
=======
  onBookDoctor: (doc: DoctorProfile, dept: ClinicalDepartment) => void;
}

/** @deprecated legacy 5-stage journey, kept for reference (owner rule: never discard). Use SIX_STAGES. */
export const FIVE_STAGES = [
  { stage: '01', title: 'UC-Zonal Intake & AI Triage', detail: 'Voice or text symptom intake matched to your Union Council node.' },
  { stage: '02', title: 'PMDC Specialist Consultation', detail: 'Verified junior review & senior consultant escalation.' },
  { stage: '03', title: 'Allied Diagnostics & IPD/OPD', detail: 'Lab sampling, imaging, and hospital ward coordination.' },
  { stage: '04', title: 'In-Lounge Observation & Rehab', detail: 'DPT physiotherapy, nutrition, and vitals telemetry.' },
  { stage: '05', title: 'Discharge & Doorstep Express', detail: 'Digital summary + ShafiPharm flat Rs. 100 doorstep delivery.' },
];

export interface HospitalStage {
  stage: string;
  title: string;
  titleUr: string;
  detail: string;
  checkpoints?: number[];
}

export const SIX_STAGES: HospitalStage[] = [
  { stage: '01', title: 'UC-Zonal Intake & AI Triage', titleUr: 'یونین کونسل انٹیک و اے آئی ٹرائیج', detail: 'Voice or text symptom intake matched to your Union Council node.' },
  { stage: '02', title: 'PMDC Specialist Consultation', titleUr: 'پی ایم ڈی سی ماہر مشاورت', detail: 'Verified junior review & senior consultant escalation.' },
  { stage: '03', title: 'Allied Diagnostics & IPD/OPD Clinical Care', titleUr: 'تشخیص اور او پی ڈی / آئی پی ڈی نگہداشت', detail: 'Lab sampling, imaging, and hospital ward coordination.' },
  { stage: '04', title: 'In-Lounge Observation & Rehabilitation', titleUr: 'مشاہدہ و بحالی', detail: 'DPT physiotherapy, nutrition, and vitals telemetry.' },
  { stage: '05', title: 'Discharge & Doorstep Express Delivery', titleUr: 'ڈسچارج و گھر تک ترسیل', detail: 'Digital summary + ShafiPharm Express flat Rs. 100 doorstep delivery.' },
  { stage: '06', title: 'Follow-up & Recovery Check-in', titleUr: 'فالو اپ و صحت یابی چیک اِن', detail: 'Automated check-ins on Day 3, Day 7 and Day 14 after discharge.', checkpoints: [3, 7, 14] },
];

export const SparkPremiumGatewayConsole: React.FC<ConsoleProps> = ({
>>>>>>> REPLACE
```

Block 3/6:
```tsx
<<<<<<< SEARCH
  const gateways = [
    { id: 'shafipharm', num: '01', label: 'ShafiPharm Express', icon: Pill },
    { id: 'allied', num: '02', label: 'Allied Health', icon: Activity },
    { id: 'flow', num: '03', label: '5-Stage Flow', icon: GitBranch },
    { id: 'nodes', num: '04', label: '36 City Nodes', icon: MapPin },
    { id: 'directory', num: '05', label: 'Specialist Roster', icon: Users },
    { id: 'matchmaker', num: '06', label: 'AI Matchmaker', icon: Sparkles },
=======
  const gateways = [
    { id: 'shafipharm', num: '01', label: 'ShafiPharm Express', icon: Pill },
    { id: 'allied', num: '02', label: 'Allied Health', icon: Activity },
    { id: 'flow', num: '03', label: '6-Stage Flow', icon: GitBranch },
    { id: 'nodes', num: '04', label: '36 City Nodes', icon: MapPin },
    { id: 'directory', num: '05', label: 'Specialist Roster', icon: Users },
    { id: 'matchmaker', num: '06', label: 'AI Matchmaker', icon: Sparkles },
>>>>>>> REPLACE
```

Block 4/6:
```tsx
<<<<<<< SEARCH
        <h2 className="font-gazette text-2xl sm:text-4xl font-bold text-stone-900">
          {lang === 'ur' ? (
            <span className="font-urdu text-stone-900" dir="rtl">
              شافی شفا کی کلینیکل سروسز اور شفا فارم ایکسپریس
            </span>
          ) : (
            'Medical Services, ShafiPharm & Clinical Gateways'
=======
        <h2 className="font-gazette text-2xl sm:text-4xl font-bold text-stone-900">
          {lang === 'ur' ? (
            <span className="font-urdu text-stone-900" dir="rtl">
              شافی شفا کی کلینیکل سروسز اور شافی فارم ایکسپریس ایکسپریس
            </span>
          ) : (
            'Medical Services, ShafiPharm & Clinical Gateways'
>>>>>>> REPLACE
```

Block 5/6:
```tsx
<<<<<<< SEARCH
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SHIFA_PHARM_CATALOG.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-stone-200 bg-[#FAF7F0]/80 p-5 flex flex-col justify-between space-y-4"
=======
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SHAFIPHARM_CATALOG.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-stone-200 bg-[#FAF7F0]/80 p-5 flex flex-col justify-between space-y-4"
>>>>>>> REPLACE
```

Block 6/6:
```tsx
<<<<<<< SEARCH
          <div className="space-y-5">
            <div>
              <h3 className="font-gazette text-xl font-bold text-stone-900">
                5-Stage Hospital Flow &amp; Cross-UC Referral Protocol
              </h3>
              <p className="text-sm text-stone-600">
                Standardized patient pathway from Union Council intake to safe home recovery.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-5">
              {FIVE_STAGES.map((st) => (
                <div
                  key={st.stage}
                  className="p-4 rounded-xl border border-stone-200 bg-[#FAF7F0] space-y-2"
                >
                  <div className="text-xs font-courier font-bold text-amber-800">Stage {st.stage}</div>
                  <div className="font-semibold text-sm text-stone-900">{st.title}</div>
                  <p className="text-xs text-stone-600 leading-relaxed">{st.detail}</p>
                </div>
              ))}
            </div>
=======
          <div className="space-y-5">
            <div>
              <h3 className="font-gazette text-xl font-bold text-stone-900">
                6-Stage Hospital Flow &amp; Cross-UC Referral Protocol
              </h3>
              <p className="text-sm text-stone-600">
                Standardized patient pathway from Union Council intake to Day 14 recovery check-in.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
              {SIX_STAGES.map((st) => (
                <div
                  key={st.stage}
                  className="p-4 rounded-xl border border-stone-200 bg-[#FAF7F0] space-y-2"
                >
                  <div className="text-xs font-courier font-bold text-amber-800">Stage {st.stage}</div>
                  <div className="font-semibold text-sm text-stone-900">{st.title}</div>
                  <div className="font-urdu text-xs text-emerald-900" dir="rtl">{st.titleUr}</div>
                  <p className="text-xs text-stone-600 leading-relaxed">{st.detail}</p>
                  {st.checkpoints && (
                    <div className="flex items-center gap-2 pt-1" aria-label="Follow-up check-in days">
                      {st.checkpoints.map((d) => (
                        <span
                          key={d}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#C5A059] bg-white text-[11px] font-courier font-bold text-emerald-900 tabular-nums"
                        >
                          D{d}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
>>>>>>> REPLACE
```

### FILE 7/10 — `src/components/TopPrayerBanner.tsx` — MODE: FULL

```tsx
import React, { useState } from 'react';
import { PhoneCall, AlertTriangle, X } from 'lucide-react';

const DISMISS_KEY = 'ss_emergency_banner_dismissed';

function wasDismissed(): boolean {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

/** Rescue 1122 emergency notice. Dismissal lasts for this browser session only. */
export const EmergencyBanner: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const [hidden, setHidden] = useState<boolean>(wasDismissed);

  if (hidden) return null;

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      /* storage unavailable: hide for this render only */
    }
    setHidden(true);
  };

  return (
    <div
      role="region"
      aria-label="Medical Emergency Notice"
      className="sticky top-0 z-50 bg-[#B91C1C] text-white border-b border-red-900/30"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <AlertTriangle className="w-4 h-4 text-amber-200 shrink-0" />
          <p className="truncate font-medium">
            {lang === 'ur'
              ? 'ایمرجنسی الرٹ: فوری طبی امداد کے لیے ریسکیو 1122 پر کال کریں یا ڈی ایچ کیو سول لائنز گوجرانوالہ تشریف لے جائیں۔'
              : 'Emergency Medical Notice: For cardiac, trauma, or acute distress, call Rescue 1122 or visit DHQ Teaching Hospital Civil Lines, Gujranwala.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden lg:inline font-urdu text-amber-100 text-xs" dir="rtl">
            وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ
          </span>
          <a
            href="tel:1122"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-white text-red-800 font-bold hover:bg-amber-50 transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Rescue 1122</span>
          </a>
          <button
            type="button"
            onClick={dismiss}
            className="p-1 rounded hover:bg-red-800 transition-colors"
            title={lang === 'ur' ? 'بند کریں' : 'Dismiss emergency notice'}
            aria-label="Dismiss emergency notice"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

/** @deprecated old name kept so existing imports keep working. Use EmergencyBanner. */
export const TopPrayerBanner = EmergencyBanner;
```

### FILE 8/10 — `src/data/departments.ts` — MODE: PATCH

Block 1/2:
```ts
<<<<<<< SEARCH
  description: string;
}

export const SHIFA_PHARM_CATALOG: PharmacyProduct[] = [
  {
    id: 'hw-accu-chek',
    nameEn: 'Accu-Chek Active Glucometer Kit',
=======
  description: string;
}

export const SHAFIPHARM_CATALOG: PharmacyProduct[] = [
  {
    id: 'hw-accu-chek',
    nameEn: 'Accu-Chek Active Glucometer Kit',
>>>>>>> REPLACE
```

Block 2/2:
```ts
<<<<<<< SEARCH
  },
];

export const ALLIED_HEALTH_DISCIPLINES = [
  'Doctor of Physical Therapy (DPT)',
  'Medical Laboratory Technology (MLT)',
=======
  },
];

/** @deprecated old misspelt name, kept so older imports keep working. Use SHAFIPHARM_CATALOG. */
export const SHIFA_PHARM_CATALOG = SHAFIPHARM_CATALOG;

export const ALLIED_HEALTH_DISCIPLINES = [
  'Doctor of Physical Therapy (DPT)',
  'Medical Laboratory Technology (MLT)',
>>>>>>> REPLACE
```

### FILE 9/10 — `src/index.css` — MODE: FULL

```css
@import "tailwindcss";

/* Shafi Shifa Medical Gazette design tokens (Tailwind v4).
   Use as bg-parchment, text-ink, border-gold, font-gazette, font-courier, etc. */
@theme {
  --color-parchment: #F6F1E7;
  --color-parchment-surface: #FAF7F0;
  --color-ink: #1C1917;
  --color-gold: #D4AF37;
  --color-gold-antique: #C5A059;
  --color-gold-deep: #996515;
  --color-hairline: #D6CEBE;
  --color-rescue: #B91C1C;
  --color-heritage-maroon: #9C2B1F;
  --color-heritage-teal: #0F6E6E;

  --font-gazette: "Playfair Display", "Newsreader", Georgia, serif;
  --font-news: "Newsreader", Georgia, serif;
  --font-urdu: "Noto Nastaliq Urdu", serif;
  --font-sans: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
  --font-courier: "Courier Prime", ui-monospace, monospace;
}

@layer base {
  html {
    scroll-behavior: smooth;
  }

  body {
    background-color: #F6F1E7;
    color: #1C1917;
    font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
    /* faint newsprint grain */
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.035'/%3E%3C/svg%3E");
  }
}

/* Existing helpers: kept unchanged for backwards compatibility */
.font-urdu {
  font-family: 'Noto Nastaliq Urdu', serif;
  line-height: 2.1;
}

.font-gazette {
  font-family: 'Playfair Display', 'Newsreader', Georgia, serif;
}

.font-courier {
  font-family: 'Courier Prime', ui-monospace, monospace;
}

/* Broadsheet rules and vintage gold-bordered card */
.hairline {
  border-color: #D6CEBE;
}

.rule-double {
  border-top: 3px double #C5A059;
}

.gold-card {
  background-color: #FAF7F0;
  border: 1px solid rgba(212, 175, 55, 0.6);
  border-radius: 0.75rem;
  box-shadow: inset 0 0 0 3px #FAF7F0, inset 0 0 0 4px rgba(212, 175, 55, 0.45);
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
}
```

### FILE 10/10 — `docs/aistudio-packs/PACK-01.md` — MODE: FULL

```markdown
# PACK-01 — Brand hygiene, Gazette tokens, dismissible 1122 banner, 6-Stage Hospital Flow

Cut from commit `d777ea0` → `5c124e5` on 2026-11-29T21:26:03+00:00.
Net change: 8 files, +145 / −25 lines (computed by git).

| File | Action | Mode | +/− | Target SHA-256 (12) |
|---|---|---|---|---|
| index.html | modify | FULL | +2/−2 | 326468e5b351 |
| public/manifest.json | modify | FULL | +3/−3 | 57b8871def11 |
| src/App.tsx | modify | PATCH | +1/−1 | d9e58c67fd24 |
| src/components/GatewayTicket.tsx | modify | PATCH | +5/−5 | 19fcba412a48 |
| src/components/SparkPremiumGatewayConsole.tsx | modify | PATCH | +40/−9 | ad0f9c18799d |
| src/components/TopPrayerBanner.tsx | modify | FULL | +44/−4 | bda613b75e9e |
| src/data/departments.ts | modify | PATCH | +4/−1 | c6e6324da339 |
| src/index.css | modify | FULL | +46/−0 | 8462038348c7 |

Real line-by-line net change: `node scripts/verify-pack.mjs PACK-01 --diff`, or the GitHub Action job summary. Verification: open the preview with `?verify=PACK-01`.
```

## REPORT CONTRACT (your final message, exactly this shape)
```
PACK PACK-01 — APPLIER SELF-REPORT (unverified until the verifier page is pasted below)
Files written as instructed: <list the FILE numbers you wrote, e.g. 1,2,3>
Files NOT written or only partly written: <list with the reason, or NONE>
PATCH blocks I could not locate: <file + block number, or NONE>
Edits I made that were NOT in this pack: <must be NONE; if not NONE, list every one>
Packages installed: <must be NONE>
Next step for the human: open the preview URL with ?verify=PACK-01 and paste the VERIFIER REPORT here.
Expected manifest seal: fe7820df9a26
```
Rules: no percentages, no "all good", no hash values, no summary of features. Only the facts above.

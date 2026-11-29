# AI STUDIO CHANGE PACK PACK-07 — Bilingual + Urdu typography + mobile and Chromebook layout fixes

Manifest seal: **24b63348832b** · Base commit: `3f4849a` · Files: 7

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
| 1 | src/dev/packs/PACK-07.json | create | FULL | manifest |
| 2 | src/App.tsx | modify | PATCH | +19/−2 |
| 3 | src/components/GatewayTicket.tsx | modify | PATCH | +3/−3 |
| 4 | src/components/Header.tsx | modify | PATCH | +19/−6 |
| 5 | src/components/TopPrayerBanner.tsx | modify | FULL | +6/−1 |
| 6 | src/index.css | modify | FULL | +33/−1 |
| 7 | docs/aistudio-packs/PACK-07.md | create | FULL | changelog |

<details><summary>diff: src/components/TopPrayerBanner.tsx</summary>

```diff
--- a/src/components/TopPrayerBanner.tsx
+++ b/src/components/TopPrayerBanner.tsx
@@ -1,4 +1,4 @@
-import React, { useState } from 'react';
+import React, { useEffect, useState } from 'react';
 import { PhoneCall, AlertTriangle, X } from 'lucide-react';
 
 const DISMISS_KEY = 'ss_emergency_banner_dismissed';
@@ -14,6 +14,11 @@
 /** Rescue 1122 emergency notice. Dismissal lasts for this browser session only. */
 export const EmergencyBanner: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
   const [hidden, setHidden] = useState<boolean>(wasDismissed);
+
+  // The sidebar and mobile bar sit below the banner; tell them its height (0 when dismissed).
+  useEffect(() => {
+    document.documentElement.style.setProperty('--banner-h', hidden ? '0px' : '2.5rem');
+  }, [hidden]);
 
   if (hidden) return null;
 
```
</details>

<details><summary>diff: src/index.css</summary>

```diff
--- a/src/index.css
+++ b/src/index.css
@@ -25,6 +25,22 @@
 @layer base {
   html {
     scroll-behavior: smooth;
+    -webkit-text-size-adjust: 100%;
+    text-size-adjust: 100%;
+    --banner-h: 2.5rem;
+  }
+
+  /* data in Courier lines up in columns */
+  .font-courier {
+    font-variant-numeric: tabular-nums;
+  }
+
+  /* comfortable tap targets on touch screens (phones, Chromebook tablets) */
+  @media (pointer: coarse) {
+    button,
+    a[role='button'] {
+      min-height: 2.25rem;
+    }
   }
 
   body {
@@ -37,11 +53,27 @@
   }
 }
 
-/* Existing helpers: kept unchanged for backwards compatibility */
+/* Existing helpers: kept for backwards compatibility */
 .font-urdu {
   font-family: 'Noto Nastaliq Urdu', serif;
   line-height: 2.1;
+  word-spacing: 0.04em;
 }
+
+/* Nastaliq needs more size than Latin text to stay readable on phones */
+.font-urdu.text-xs { font-size: 0.875rem; }
+.font-urdu.text-\[11px\],
+.font-urdu.text-\[10px\] { font-size: 0.8125rem; }
+/* tall Nastaliq letters get clipped inside truncate / overflow-hidden boxes */
+.font-urdu.truncate { padding-block: 0.2em; }
+
+/* Quranic Arabic (Uthmani script) */
+.font-quran {
+  font-family: 'Amiri Quran', 'Amiri', serif;
+  line-height: 2;
+}
+
+:lang(ur) body { text-rendering: optimizeLegibility; }
 
 .font-gazette {
   font-family: 'Playfair Display', 'Newsreader', Georgia, serif;
```
</details>

## FILES

### FILE 1/7 — `src/dev/packs/PACK-07.json` — MODE: FULL

```json
{
  "packId": "PACK-07",
  "title": "Bilingual + Urdu typography + mobile and Chromebook layout fixes",
  "baseCommit": "3f4849a",
  "targetCommit": "d6282bb",
  "createdAt": "2026-11-29T21:26:05+00:00",
  "files": [
    {"path":"src/App.tsx","action":"modify","baseSha256":"2922a5dc9c935faf89a864a33c208ad9561ca9ffe00ed851aeed067b30cc6220","targetSha256":"c258a1d945ef37701fdd3321aeac7ebec4dad9a0f5725109e91ae7c859cf09a9","targetLines":373,"chunkHashes":["779f007f8f","4e4cf2217e","ff5ac36753","5cefe3d4ab","bc088218d8","c911b9bd26","9e664ea8f8","b3cbc2d54c","21d7a7428a","a7f8f7db45","aa4146217c","3538376636","eae31168e7","1f94aa99a6","76c89d98ff"]},
    {"path":"src/components/GatewayTicket.tsx","action":"modify","baseSha256":"eee082a6e236654c439720caa103de39dbd1ac7fcebc4d7bf843051e9581a1cc","targetSha256":"5678ecc936ad5c715cacf6f00f127f4c3aa2384212085edab81df98881b36bdb","targetLines":192,"chunkHashes":["b405271b7f","4b445f0c15","4cae1fa27e","2204ab9a25","08e639c37f","6bb8bb0a36","82435d522e","aefabd9bd2"]},
    {"path":"src/components/Header.tsx","action":"modify","baseSha256":"5dc37c1a428db7ce9a115b6f66b38c720129a808f9cf3c684226cc096a724517","targetSha256":"5c24f354d54802c9d3e117b6ed4ca81ec6c0dcbb2593955263c4d35475a81303","targetLines":236,"chunkHashes":["802df039ba","8e74ca2181","6bebe062b7","93e4ed819c","8949d415c9","3559b5c4f9","36b2a2ca56","7f6062e252","a2bec10ee5","ee2567302a"]},
    {"path":"src/components/TopPrayerBanner.tsx","action":"modify","baseSha256":"bda613b75e9e20e87078f9a294ba9d828371d9257e6be2bcf8ea2eb4be6c9c01","targetSha256":"3814c9ef6fbdfdc147a3ae6931e55b156d86f998d712e013bb8f203407df0713","targetLines":77,"chunkHashes":["53a7dbbfee","2ab57eafb6","0165cac630","e584962329"]},
    {"path":"src/index.css","action":"modify","baseSha256":"db88c01bb3ba3f18ff89f4fbf874e95990aac7e6729f48f9086d8f3cf9ff8d22","targetSha256":"bc3b6fa3bd4a93f7eddca089da62c8bfef923d8af117f52bfae8697b3f97972e","targetLines":106,"chunkHashes":["d539c8bc18","8c428b57c2","5637c0239b","02dee6796b","3f964c278c"]},
    {"path":"docs/aistudio-packs/PACK-07.md","action":"create","baseSha256":null,"targetSha256":"6b5f85fcfd37067690a183b18d5dd90c7061e93bf0eb6aafd7acdd033b51be93","targetLines":14,"chunkHashes":["9827dacb7f"]}
  ]
}
```

### FILE 2/7 — `src/App.tsx` — MODE: PATCH

Block 1/2:
```tsx
<<<<<<< SEARCH
import { useTheme } from './theme/useTheme';

export function App() {
  const [lang, setLang] = useState<'en' | 'ur'>('en');
  const [user, setUser] = useState<User | null>(null);
  const [activeSection, setActiveSection] = useState('home');
  const [activeGateway, setActiveGateway] = useState('shafipharm');
=======
import { useTheme } from './theme/useTheme';

export function App() {
  const [lang, setLang] = useState<'en' | 'ur'>(() => {
    try {
      return localStorage.getItem('ss_lang') === 'ur' ? 'ur' : 'en';
    } catch {
      return 'en';
    }
  });

  // Remember the language and tell the browser / screen readers which language the page is in.
  // Layout stays left-to-right until every string is translated; Urdu blocks set dir="rtl" themselves.
  useEffect(() => {
    document.documentElement.lang = lang === 'ur' ? 'ur' : 'en';
    try {
      localStorage.setItem('ss_lang', lang);
    } catch {
      /* ignore */
    }
  }, [lang]);
  const [user, setUser] = useState<User | null>(null);
  const [activeSection, setActiveSection] = useState('home');
  const [activeGateway, setActiveGateway] = useState('shafipharm');
>>>>>>> REPLACE
```

Block 2/2:
```tsx
<<<<<<< SEARCH
      />

      {/* Main Content Offset for Fixed Left Sidebar */}
      <div className="lg:pl-64">
        {isLegalPage ? (
          <main className="max-w-3xl mx-auto px-4 sm:px-8 py-14 space-y-6">
            <button
=======
      />

      {/* Main Content Offset for Fixed Left Sidebar */}
      <div className="lg:pl-56 xl:pl-64">
        {isLegalPage ? (
          <main className="max-w-3xl mx-auto px-4 sm:px-8 py-14 space-y-6">
            <button
>>>>>>> REPLACE
```

### FILE 3/7 — `src/components/GatewayTicket.tsx` — MODE: PATCH

Block 1/2:
```tsx
<<<<<<< SEARCH

      {/* Main Hero: Corridor & Heritage + 9 Dimensions of Health honeycomb */}
      <div className="rounded-2xl border border-stone-300 bg-white p-6 sm:p-10 shadow-sm">
        <div className="grid gap-10 lg:grid-cols-12 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-800">
              Regional Medical Heritage &amp; Clinical Directory
            </p>
=======

      {/* Main Hero: Corridor & Heritage + 9 Dimensions of Health honeycomb */}
      <div className="rounded-2xl border border-stone-300 bg-white p-6 sm:p-10 shadow-sm">
        <div className="grid gap-10 xl:grid-cols-12 items-center">
          {/* Left Editorial Column */}
          <div className="xl:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-800">
              Regional Medical Heritage &amp; Clinical Directory
            </p>
>>>>>>> REPLACE
```

Block 2/2:
```tsx
<<<<<<< SEARCH
          </div>

          {/* Right Column: 9 Dimensions of Health honeycomb (classic 9 Pillars kept behind a toggle) */}
          <div className="lg:col-span-5">
            <NineDimensionsHoneycomb
              lang={lang}
              onExplore={(target) => {
=======
          </div>

          {/* Right Column: 9 Dimensions of Health honeycomb (classic 9 Pillars kept behind a toggle) */}
          <div className="xl:col-span-5 flex justify-center">
            <NineDimensionsHoneycomb
              lang={lang}
              onExplore={(target) => {
>>>>>>> REPLACE
```

### FILE 4/7 — `src/components/Header.tsx` — MODE: PATCH

Block 1/5:
```tsx
<<<<<<< SEARCH
import React, { useState } from 'react';
import {
  Home,
  Stethoscope,
=======
import React, { useEffect, useState } from 'react';
import {
  Home,
  Stethoscope,
>>>>>>> REPLACE
```

Block 2/5:
```tsx
<<<<<<< SEARCH
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'home', label: lang === 'ur' ? 'ہوم' : 'Home', icon: Home, targetId: 'hero-corridor' },
    { id: 'doctors', label: lang === 'ur' ? 'ڈاکٹرز' : 'Doctors', icon: Stethoscope, targetId: 'departments' },
=======
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Mobile drawer: Esc closes it, and the page behind it does not scroll.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const navItems = [
    { id: 'home', label: lang === 'ur' ? 'ہوم' : 'Home', icon: Home, targetId: 'hero-corridor' },
    { id: 'doctors', label: lang === 'ur' ? 'ڈاکٹرز' : 'Doctors', icon: Stethoscope, targetId: 'departments' },
>>>>>>> REPLACE
```

Block 3/5:
```tsx
<<<<<<< SEARCH
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full py-5 px-4 bg-[#FAF7F0] border-r border-stone-300/80 text-stone-900">
      <div className="space-y-5">
        {/* Theme toggle sits above the crest: Gazette ⇄ Neon */}
        <ThemeToggle theme={theme} onToggle={onToggleTheme} lang={lang} />
=======
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between gap-6 h-full overflow-y-auto overscroll-contain py-5 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] bg-[#FAF7F0] border-r border-stone-300/80 text-stone-900">
      <div className="space-y-5">
        {/* Theme toggle sits above the crest: Gazette ⇄ Neon */}
        <ThemeToggle theme={theme} onToggle={onToggleTheme} lang={lang} />
>>>>>>> REPLACE
```

Block 4/5:
```tsx
<<<<<<< SEARCH
  return (
    <>
      {/* Fixed Left Vertical Sidebar (Desktop lg+) */}
      <aside className="hidden lg:block fixed left-0 top-10 bottom-0 w-64 z-40">
        {sidebarContent}
      </aside>

      {/* Mobile Header Bar (<lg) */}
      <div className="lg:hidden sticky top-10 z-40 bg-[#FAF7F0]/95 backdrop-blur-md border-b border-stone-300 px-4 h-12 flex items-center justify-between">
        <button
          onClick={() => handleNavClick(navItems[0])}
          className="flex items-center gap-2 font-gazette font-bold text-base text-stone-900"
=======
  return (
    <>
      {/* Fixed Left Vertical Sidebar (Desktop lg+) */}
      <aside className="hidden lg:block fixed left-0 top-[var(--banner-h,2.5rem)] bottom-0 lg:w-56 xl:w-64 z-40">
        {sidebarContent}
      </aside>

      {/* Mobile Header Bar (<lg) */}
      <div className="lg:hidden sticky top-[var(--banner-h,2.5rem)] z-40 bg-[#FAF7F0]/95 backdrop-blur-md border-b border-stone-300 px-4 h-12 flex items-center justify-between">
        <button
          onClick={() => handleNavClick(navItems[0])}
          className="flex items-center gap-2 font-gazette font-bold text-base text-stone-900"
>>>>>>> REPLACE
```

Block 5/5:
```tsx
<<<<<<< SEARCH

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-64 h-full shadow-xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-stone-950/35"
            onClick={() => setMobileOpen(false)}
=======

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="w-[min(18rem,85vw)] h-full shadow-xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-stone-950/35"
            onClick={() => setMobileOpen(false)}
>>>>>>> REPLACE
```

### FILE 5/7 — `src/components/TopPrayerBanner.tsx` — MODE: FULL

```tsx
import React, { useEffect, useState } from 'react';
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

  // The sidebar and mobile bar sit below the banner; tell them its height (0 when dismissed).
  useEffect(() => {
    document.documentElement.style.setProperty('--banner-h', hidden ? '0px' : '2.5rem');
  }, [hidden]);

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

### FILE 6/7 — `src/index.css` — MODE: FULL

```css
@import "tailwindcss";
@import "./theme/neon.css";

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
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
    --banner-h: 2.5rem;
  }

  /* data in Courier lines up in columns */
  .font-courier {
    font-variant-numeric: tabular-nums;
  }

  /* comfortable tap targets on touch screens (phones, Chromebook tablets) */
  @media (pointer: coarse) {
    button,
    a[role='button'] {
      min-height: 2.25rem;
    }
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

/* Existing helpers: kept for backwards compatibility */
.font-urdu {
  font-family: 'Noto Nastaliq Urdu', serif;
  line-height: 2.1;
  word-spacing: 0.04em;
}

/* Nastaliq needs more size than Latin text to stay readable on phones */
.font-urdu.text-xs { font-size: 0.875rem; }
.font-urdu.text-\[11px\],
.font-urdu.text-\[10px\] { font-size: 0.8125rem; }
/* tall Nastaliq letters get clipped inside truncate / overflow-hidden boxes */
.font-urdu.truncate { padding-block: 0.2em; }

/* Quranic Arabic (Uthmani script) */
.font-quran {
  font-family: 'Amiri Quran', 'Amiri', serif;
  line-height: 2;
}

:lang(ur) body { text-rendering: optimizeLegibility; }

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

### FILE 7/7 — `docs/aistudio-packs/PACK-07.md` — MODE: FULL

```markdown
# PACK-07 — Bilingual + Urdu typography + mobile and Chromebook layout fixes

Cut from commit `3f4849a` → `d6282bb` on 2026-11-29T21:26:05+00:00.
Net change: 5 files, +80 / −13 lines (computed by git).

| File | Action | Mode | +/− | Target SHA-256 (12) |
|---|---|---|---|---|
| src/App.tsx | modify | PATCH | +19/−2 | c258a1d945ef |
| src/components/GatewayTicket.tsx | modify | PATCH | +3/−3 | 5678ecc936ad |
| src/components/Header.tsx | modify | PATCH | +19/−6 | 5c24f354d548 |
| src/components/TopPrayerBanner.tsx | modify | FULL | +6/−1 | 3814c9ef6fbd |
| src/index.css | modify | FULL | +33/−1 | bc3b6fa3bd4a |

Real line-by-line net change: `node scripts/verify-pack.mjs PACK-07 --diff`, or the GitHub Action job summary. Verification: open the preview with `?verify=PACK-07`.
```

## REPORT CONTRACT (your final message, exactly this shape)
```
PACK PACK-07 — APPLIER SELF-REPORT (unverified until the verifier page is pasted below)
Files written as instructed: <list the FILE numbers you wrote, e.g. 1,2,3>
Files NOT written or only partly written: <list with the reason, or NONE>
PATCH blocks I could not locate: <file + block number, or NONE>
Edits I made that were NOT in this pack: <must be NONE; if not NONE, list every one>
Packages installed: <must be NONE>
Next step for the human: open the preview URL with ?verify=PACK-07 and paste the VERIFIER REPORT here.
Expected manifest seal: 24b63348832b
```
Rules: no percentages, no "all good", no hash values, no summary of features. Only the facts above.

# AI STUDIO CHANGE PACK PACK-05 — Gazette + 7-Neon dark theme, new Gujranwala crest, theme toggle above crest

Manifest seal: **617c1733e132** · Base commit: `63c6fde` · Files: 12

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
| 1 | src/dev/packs/PACK-05.json | create | FULL | manifest |
| 2 | index.html | modify | FULL | +13/−1 |
| 3 | public/icon.svg | create | FULL | +9/−0 |
| 4 | public/manifest.json | modify | FULL | +11/−0 |
| 5 | src/App.tsx | modify | PATCH | +4/−0 |
| 6 | src/components/Header.tsx | modify | PATCH | +14/−13 |
| 7 | src/components/ShafiShifaCrest.tsx | create | FULL | +52/−0 |
| 8 | src/components/ThemeToggle.tsx | create | FULL | +40/−0 |
| 9 | src/index.css | modify | FULL | +1/−0 |
| 10 | src/theme/neon.css | create | FULL | +170/−0 |
| 11 | src/theme/useTheme.ts | create | FULL | +57/−0 |
| 12 | docs/aistudio-packs/PACK-05.md | create | FULL | changelog |

<details><summary>diff: index.html</summary>

```diff
--- a/index.html
+++ b/index.html
@@ -12,13 +12,25 @@
     <meta property="og:title" content="Shafi Shifa Medical Gazette" />
     <meta property="og:description" content="The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy with flat Rs. 100 delivery, AI prescription verification, and ShafiGrow clinic management." />
     <meta name="theme-color" content="#F6F1E7" />
+    <script>
+      // Apply the saved theme before first paint (no cream flash for Neon users).
+      (function () {
+        try {
+          var t = localStorage.getItem('ss_theme');
+          if (t !== 'gazette' && t !== 'neon') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'neon' : 'gazette';
+          document.documentElement.dataset.theme = t;
+          if (t === 'neon') document.querySelector('meta[name="theme-color"]').setAttribute('content', '#000000');
+        } catch (e) {}
+      })();
+    </script>
     <script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Shafi Shifa","alternateName":"Shafi Shifa Medical Gazette","url":"https://shafishifa.com/","logo":"https://shafishifa.com/logo-512.png","areaServed":"Gujranwala Division, Punjab, Pakistan"}</script>
     <meta name="mobile-web-app-capable" content="yes" />
     <meta name="apple-mobile-web-app-capable" content="yes" />
     <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
     <meta name="apple-mobile-web-app-title" content="Shafi Shifa" />
     <link rel="manifest" href="/manifest.json" />
-    <link rel="icon" type="image/png" href="/logo-192.png" />
+    <link rel="icon" type="image/svg+xml" href="/icon.svg" />
+    <link rel="icon" type="image/png" sizes="192x192" href="/logo-192.png" />
     <link rel="apple-touch-icon" href="/logo-192.png" />
     <link rel="preconnect" href="https://fonts.googleapis.com" />
     <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
```
</details>

<details><summary>diff: public/manifest.json</summary>

```diff
--- a/public/manifest.json
+++ b/public/manifest.json
@@ -8,6 +8,11 @@
   "theme_color": "#F6F1E7",
   "icons": [
     {
+      "src": "/icon.svg",
+      "sizes": "any",
+      "type": "image/svg+xml"
+    },
+    {
       "src": "/logo-192.png",
       "sizes": "192x192",
       "type": "image/png"
@@ -16,6 +21,12 @@
       "src": "/logo-512.png",
       "sizes": "512x512",
       "type": "image/png"
+    },
+    {
+      "src": "/logo-maskable-512.png",
+      "sizes": "512x512",
+      "type": "image/png",
+      "purpose": "maskable"
     }
   ]
 }
```
</details>

<details><summary>diff: src/index.css</summary>

```diff
--- a/src/index.css
+++ b/src/index.css
@@ -1,4 +1,5 @@
 @import "tailwindcss";
+@import "./theme/neon.css";
 
 /* Shafi Shifa Medical Gazette design tokens (Tailwind v4).
    Use as bg-parchment, text-ink, border-gold, font-gazette, font-courier, etc. */
```
</details>

## BINARY FILES (not in this prompt: upload these by hand from the GitHub branch, or sync from GitHub)

- `public/logo-192.png` (changed)
- `public/logo-512.png` (changed)
- `public/logo-legacy-192.png` (new)
- `public/logo-legacy-512.png` (new)
- `public/logo-maskable-512.png` (new)
These are not hash-checked by this pack. The app works without them; they only change icons.

## FILES

### FILE 1/12 — `src/dev/packs/PACK-05.json` — MODE: FULL

```json
{
  "packId": "PACK-05",
  "title": "Gazette + 7-Neon dark theme, new Gujranwala crest, theme toggle above crest",
  "baseCommit": "63c6fde",
  "targetCommit": "33bd34d",
  "createdAt": "2026-11-29T21:26:05+00:00",
  "files": [
    {"path":"index.html","action":"modify","baseSha256":"4298b736f860355f32594f046b395db704140fab9f9165c30cad88849605184f","targetSha256":"e2ced184518f0d0a3475d1a40723593990a02f08a445bc515ca2fa3f8f4636a2","targetLines":53,"chunkHashes":["4d323df68d","3c977d5f17","85926466d6"]},
    {"path":"public/icon.svg","action":"create","baseSha256":null,"targetSha256":"dc5d32405cba5e601360c4b8d65341a4196e3335b1295cba290ed5ad3cc61db5","targetLines":9,"chunkHashes":["59d5bd4e62"]},
    {"path":"public/manifest.json","action":"modify","baseSha256":"57b8871def117a637cb215d3ac4f867da5cd6dc4a183cf6089bf26e47abaef9e","targetSha256":"7fc1072e363cfe51086c5a493176b08d0787b443cbc1db28a69c6d4165a9fda6","targetLines":32,"chunkHashes":["88f12a58fe","b0538520a3"]},
    {"path":"src/App.tsx","action":"modify","baseSha256":"942560314b6f8ce94095f3809e3c866bcb242e44750958a4ff7d98de6267bb85","targetSha256":"2922a5dc9c935faf89a864a33c208ad9561ca9ffe00ed851aeed067b30cc6220","targetLines":356,"chunkHashes":["779f007f8f","a3b218cae7","6375fdffd0","0943606803","bad348a621","8a449374b3","76da4abe13","eb7c261f9d","39c9de834b","a411794c54","c724a55b56","b982e4b21b","d58960ecc0","77f585bb52","1e17c7cc20"]},
    {"path":"src/components/Header.tsx","action":"modify","baseSha256":"0d3dafd0fd401115f9cdf1c8a6a236c05f1beeb000fea2ea9884fedab5dc9f87","targetSha256":"5dc37c1a428db7ce9a115b6f66b38c720129a808f9cf3c684226cc096a724517","targetLines":223,"chunkHashes":["fe49a89665","8e74ca2181","eef8bf8fc7","c5d4de9086","9a4b0624bd","eeb1b5151e","8bcb08b15f","b749cfa81b","c43d90b20a"]},
    {"path":"src/components/ShafiShifaCrest.tsx","action":"create","baseSha256":null,"targetSha256":"17fcc8a428c71f8215eab09b9a6339986aa78bc60aa1ca9092f040ac8f884987","targetLines":52,"chunkHashes":["1ab82273ab","a2b5741c3c","a8171e153d"]},
    {"path":"src/components/ThemeToggle.tsx","action":"create","baseSha256":null,"targetSha256":"c8a5b3c4054bbc96f141f69e6bf39d722bd74eaa43f08a179677d849bbe07acd","targetLines":40,"chunkHashes":["d289f7e949","6f18b576bf"]},
    {"path":"src/index.css","action":"modify","baseSha256":"8462038348c723a0aa96c592c65f58d3d931aa8d1acc6d535ae5d23086360961","targetSha256":"db88c01bb3ba3f18ff89f4fbf874e95990aac7e6729f48f9086d8f3cf9ff8d22","targetLines":74,"chunkHashes":["d539c8bc18","9b71cc99dc","7bfd757035"]},
    {"path":"src/theme/neon.css","action":"create","baseSha256":null,"targetSha256":"f62a5b64dce52982984eae31d2f0245d3d03542096caf39f1198fc636fad64ef","targetLines":170,"chunkHashes":["bff865ed38","de6b4c9dcc","2395b8693c","945f723873","6f250df6ff","4dba2271e3","bf0751a244"]},
    {"path":"src/theme/useTheme.ts","action":"create","baseSha256":null,"targetSha256":"b5d350b7e44fc48572bd8aba3dd538dc39862978a76a3acf260bc15134e840e4","targetLines":57,"chunkHashes":["613b2a0c45","9080b169e0","0a6c529a11"]},
    {"path":"docs/aistudio-packs/PACK-05.md","action":"create","baseSha256":null,"targetSha256":"fcb0c08693c563352f9b815122d8266f0283bb8bea1deaa62f1847d0082ecfb6","targetLines":19,"chunkHashes":["ffee901506"]}
  ]
}
```

### FILE 2/12 — `index.html` — MODE: FULL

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
    <script>
      // Apply the saved theme before first paint (no cream flash for Neon users).
      (function () {
        try {
          var t = localStorage.getItem('ss_theme');
          if (t !== 'gazette' && t !== 'neon') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'neon' : 'gazette';
          document.documentElement.dataset.theme = t;
          if (t === 'neon') document.querySelector('meta[name="theme-color"]').setAttribute('content', '#000000');
        } catch (e) {}
      })();
    </script>
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Shafi Shifa","alternateName":"Shafi Shifa Medical Gazette","url":"https://shafishifa.com/","logo":"https://shafishifa.com/logo-512.png","areaServed":"Gujranwala Division, Punjab, Pakistan"}</script>
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="Shafi Shifa" />
    <link rel="manifest" href="/manifest.json" />
    <link rel="icon" type="image/svg+xml" href="/icon.svg" />
    <link rel="icon" type="image/png" sizes="192x192" href="/logo-192.png" />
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

### FILE 3/12 — `public/icon.svg` — MODE: FULL

```
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#FAF7F0" stroke="#C5A059" stroke-width="2.5"/>
<circle cx="32" cy="32" r="25.5" fill="none" stroke="#C5A059" stroke-width="0.9" stroke-dasharray="1.6 1.4"/>
<g fill="#14532D"><ellipse cx="13.38" cy="21.25" rx="3.2" ry="1.4" transform="rotate(-240.0 13.38 21.25)"/><ellipse cx="10.71" cy="29.01" rx="3.2" ry="1.4" transform="rotate(-262.0 10.71 29.01)"/><ellipse cx="11.14" cy="37.20" rx="3.2" ry="1.4" transform="rotate(-284.0 11.14 37.20)"/><ellipse cx="14.61" cy="44.64" rx="3.2" ry="1.4" transform="rotate(-306.0 14.61 44.64)"/><ellipse cx="20.61" cy="50.23" rx="3.2" ry="1.4" transform="rotate(-328.0 20.61 50.23)"/><ellipse cx="50.62" cy="21.25" rx="3.2" ry="1.4" transform="rotate(-120.0 50.62 21.25)"/><ellipse cx="53.29" cy="29.01" rx="3.2" ry="1.4" transform="rotate(-98.0 53.29 29.01)"/><ellipse cx="52.86" cy="37.20" rx="3.2" ry="1.4" transform="rotate(-76.0 52.86 37.20)"/><ellipse cx="49.39" cy="44.64" rx="3.2" ry="1.4" transform="rotate(-54.0 49.39 44.64)"/><ellipse cx="43.39" cy="50.23" rx="3.2" ry="1.4" transform="rotate(-32.0 43.39 50.23)"/></g>
<g stroke="#C5A059" stroke-linecap="round"><line x1="23" y1="45" x2="37.5" y2="28.7" stroke-width="2.2"/><line x1="41" y1="45" x2="26.5" y2="28.7" stroke-width="2.2"/>
<line x1="22.2" y1="46" x2="25.4" y2="42.4" stroke-width="3.4"/><line x1="41.8" y1="46" x2="38.6" y2="42.4" stroke-width="3.4"/></g>
<g fill="#C5A059"><path d="M-3 0C-3-1.6 1-4.6 5-4.4C8.6-4.2 8.6 4.2 5 4.4C1 4.6-3 1.6-3 0Z" transform="translate(39.2 26.2) rotate(-48.4)"/><path d="M-3 0C-3-1.6 1-4.6 5-4.4C8.6-4.2 8.6 4.2 5 4.4C1 4.6-3 1.6-3 0Z" transform="translate(24.8 26.2) rotate(-131.6)"/></g>
<path d="M32 9a5.6 5.6 0 1 0 4.9 8.4 4.5 4.5 0 1 1-4.9-8.4z" fill="#14532D"/>
<path d="M32 35.5c2.3 2.9 3.4 4.8 3.4 6.3a3.4 3.4 0 0 1-6.8 0c0-1.5 1.1-3.4 3.4-6.3z" fill="#14532D"/>
<path d="M18 51q14 5.5 28 0" fill="none" stroke="#C5A059" stroke-width="2" stroke-linecap="round"/></svg>
```

### FILE 4/12 — `public/manifest.json` — MODE: FULL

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
      "src": "/icon.svg",
      "sizes": "any",
      "type": "image/svg+xml"
    },
    {
      "src": "/logo-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/logo-512.png",
      "sizes": "512x512",
      "type": "image/png"
    },
    {
      "src": "/logo-maskable-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    }
  ]
}
```

### FILE 5/12 — `src/App.tsx` — MODE: PATCH

Block 1/3:
```tsx
<<<<<<< SEARCH
import type { ClinicalDepartment, DoctorProfile, PharmacyProduct } from './data/departments';
import { useHoneybee } from './honeybee/useHoneybee';
import { HoneybeeLaunchBanner } from './components/HoneybeeLaunchBanner';

export function App() {
  const [lang, setLang] = useState<'en' | 'ur'>('en');
=======
import type { ClinicalDepartment, DoctorProfile, PharmacyProduct } from './data/departments';
import { useHoneybee } from './honeybee/useHoneybee';
import { HoneybeeLaunchBanner } from './components/HoneybeeLaunchBanner';
import { useTheme } from './theme/useTheme';

export function App() {
  const [lang, setLang] = useState<'en' | 'ur'>('en');
>>>>>>> REPLACE
```

Block 2/3:
```tsx
<<<<<<< SEARCH

  // Honeybee Lock: booking and profile landing are controlled by signed Honeybee documents.
  const honeybee = useHoneybee();
  const requestBooking = (doctor: DoctorProfile, dept: ClinicalDepartment) => {
    if (honeybee.canBook(doctor)) setBookingTarget({ doctor, dept });
    else setPrelaunchDoctor(doctor);
=======

  // Honeybee Lock: booking and profile landing are controlled by signed Honeybee documents.
  const honeybee = useHoneybee();
  const { theme, toggle: toggleTheme } = useTheme();
  const requestBooking = (doctor: DoctorProfile, dept: ClinicalDepartment) => {
    if (honeybee.canBook(doctor)) setBookingTarget({ doctor, dept });
    else setPrelaunchDoctor(doctor);
>>>>>>> REPLACE
```

Block 3/3:
```tsx
<<<<<<< SEARCH
          }
        }}
        onNavigate={navigate}
      />

      {/* Main Content Offset for Fixed Left Sidebar */}
=======
          }
        }}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main Content Offset for Fixed Left Sidebar */}
>>>>>>> REPLACE
```

### FILE 6/12 — `src/components/Header.tsx` — MODE: PATCH

Block 1/5:
```tsx
<<<<<<< SEARCH
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';

interface SidebarProps {
  lang: 'en' | 'ur';
=======
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { ShafiShifaCrest } from './ShafiShifaCrest';
import { ThemeToggle } from './ThemeToggle';
import type { ThemeName } from '../theme/useTheme';

interface SidebarProps {
  lang: 'en' | 'ur';
>>>>>>> REPLACE
```

Block 2/5:
```tsx
<<<<<<< SEARCH
  activeSection: string;
  onSelectSection: (section: string) => void;
  onNavigate: (route: string) => void;
}

export const Header: React.FC<SidebarProps> = ({
=======
  activeSection: string;
  onSelectSection: (section: string) => void;
  onNavigate: (route: string) => void;
  theme: ThemeName;
  onToggleTheme: () => void;
}

export const Header: React.FC<SidebarProps> = ({
>>>>>>> REPLACE
```

Block 3/5:
```tsx
<<<<<<< SEARCH
  activeSection,
  onSelectSection,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

=======
  activeSection,
  onSelectSection,
  onNavigate,
  theme,
  onToggleTheme,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

>>>>>>> REPLACE
```

Block 4/5:
```tsx
<<<<<<< SEARCH

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full py-5 px-4 bg-[#FAF7F0] border-r border-stone-300/80 text-stone-900">
      <div className="space-y-6">
        {/* Brand Block */}
        <button
          onClick={() => handleNavClick(navItems[0])}
          className="w-full flex items-center gap-3 text-left pb-4 border-b border-stone-200"
        >
          <img
            src="/logo-192.png"
            alt="Shafi Shifa Medical Gazette Crest"
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-xl border border-amber-700/30 object-cover shrink-0 bg-white"
          />
          <div className="min-w-0">
            <div className="font-gazette font-bold text-lg text-stone-900 leading-tight truncate">
              Shafi Shifa
=======

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full py-5 px-4 bg-[#FAF7F0] border-r border-stone-300/80 text-stone-900">
      <div className="space-y-5">
        {/* Theme toggle sits above the crest: Gazette ⇄ Neon */}
        <ThemeToggle theme={theme} onToggle={onToggleTheme} lang={lang} />

        {/* Brand Block */}
        <button
          onClick={() => handleNavClick(navItems[0])}
          className="w-full flex items-center gap-3 text-left pb-4 border-b border-stone-200"
        >
          <ShafiShifaCrest size={44} title="Shafi Shifa Medical Gazette crest" />
          <div className="min-w-0">
            <div className="font-gazette font-bold text-lg text-stone-900 leading-tight truncate">
              Shafi Shifa
>>>>>>> REPLACE
```

Block 5/5:
```tsx
<<<<<<< SEARCH
          onClick={() => handleNavClick(navItems[0])}
          className="flex items-center gap-2 font-gazette font-bold text-base text-stone-900"
        >
          <img
            src="/logo-192.png"
            alt="Shafi Shifa"
            referrerPolicy="no-referrer"
            className="w-7 h-7 rounded-lg border border-stone-300 object-cover"
          />
          <span>Shafi Shifa</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenCart}
            className="px-2.5 py-1 rounded border border-stone-300 bg-white text-xs font-semibold text-stone-800 tabular-nums"
=======
          onClick={() => handleNavClick(navItems[0])}
          className="flex items-center gap-2 font-gazette font-bold text-base text-stone-900"
        >
          <ShafiShifaCrest size={30} title="Shafi Shifa" />
          <span>Shafi Shifa</span>
        </button>

        <div className="flex items-center gap-2">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} lang={lang} compact />
          <button
            onClick={onOpenCart}
            className="px-2.5 py-1 rounded border border-stone-300 bg-white text-xs font-semibold text-stone-800 tabular-nums"
>>>>>>> REPLACE
```

### FILE 7/12 — `src/components/ShafiShifaCrest.tsx` — MODE: FULL

```tsx
import React from 'react';

/**
 * Shafi Shifa crest: Gujranwala heritage roundel.
 * Olive wreath (healing) · crossed Pehlwan gurz clubs (City of Pehlwans) · crescent with a drop of shifa.
 * Colours come from CSS variables so the crest follows the Gazette and Neon themes:
 *   --crest-field, --crest-gold, --crest-ink   (defined in index.css / theme)
 * public/icon.svg is the same drawing with fixed Gazette colours (PWA / favicon).
 */
const LEAVES: [number, number, number][] = [
  [13.38, 21.25, -240.0],
  [10.71, 29.01, -262.0],
  [11.14, 37.20, -284.0],
  [14.61, 44.64, -306.0],
  [20.61, 50.23, -328.0],
  [50.62, 21.25, -120.0],
  [53.29, 29.01, -98.0],
  [52.86, 37.20, -76.0],
  [49.39, 44.64, -54.0],
  [43.39, 50.23, -32.0],
];
const HEAD = 'M-3 0C-3-1.6 1-4.6 5-4.4C8.6-4.2 8.6 4.2 5 4.4C1 4.6-3 1.6-3 0Z';

export const ShafiShifaCrest: React.FC<{ size?: number; className?: string; title?: string }> = ({
  size = 40,
  className = '',
  title = 'Shafi Shifa crest',
}) => (
  <svg viewBox="0 0 64 64" width={size} height={size} className={`shafi-crest shrink-0 ${className}`} role="img" aria-label={title}>
    <title>{title}</title>
    <circle cx="32" cy="32" r="30" fill="var(--crest-field)" stroke="var(--crest-gold)" strokeWidth="2.5" />
    <circle cx="32" cy="32" r="25.5" fill="none" stroke="var(--crest-gold)" strokeWidth="0.9" strokeDasharray="1.6 1.4" />
    <g fill="var(--crest-ink)">
      {LEAVES.map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx="3.2" ry="1.4" transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </g>
    <g stroke="var(--crest-gold)" strokeLinecap="round">
      <line x1="23" y1="45" x2="37.5" y2="28.7" strokeWidth="2.2" />
      <line x1="41" y1="45" x2="26.5" y2="28.7" strokeWidth="2.2" />
      <line x1="22.2" y1="46" x2="25.4" y2="42.4" strokeWidth="3.4" />
      <line x1="41.8" y1="46" x2="38.6" y2="42.4" strokeWidth="3.4" />
    </g>
    <g fill="var(--crest-gold)">
      <path d={HEAD} transform="translate(39.2 26.2) rotate(-48.4)" />
      <path d={HEAD} transform="translate(24.8 26.2) rotate(-131.6)" />
    </g>
    <path d="M32 9a5.6 5.6 0 1 0 4.9 8.4 4.5 4.5 0 1 1-4.9-8.4z" fill="var(--crest-ink)" />
    <path d="M32 35.5c2.3 2.9 3.4 4.8 3.4 6.3a3.4 3.4 0 0 1-6.8 0c0-1.5 1.1-3.4 3.4-6.3z" fill="var(--crest-ink)" />
    <path d="M18 51q14 5.5 28 0" fill="none" stroke="var(--crest-gold)" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
```

### FILE 8/12 — `src/components/ThemeToggle.tsx` — MODE: FULL

```tsx
import React from 'react';
import { Newspaper } from 'lucide-react';
import { NEON_SPECTRUM, type ThemeName } from '../theme/useTheme';

/** Gazette (cream newsprint) ⇄ Neon (7 rays on black). */
export const ThemeToggle: React.FC<{ theme: ThemeName; onToggle: () => void; lang: 'en' | 'ur'; compact?: boolean }> = ({
  theme,
  onToggle,
  lang,
  compact = false,
}) => {
  const neon = theme === 'neon';
  const label = neon
    ? lang === 'ur' ? 'گزٹ تھیم' : 'Gazette theme'
    : lang === 'ur' ? 'نیون تھیم' : 'Neon theme';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={neon}
      aria-label={`Switch to ${neon ? 'Gazette' : 'Neon'} theme`}
      title={label}
      className={`theme-toggle inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white text-xs font-semibold text-stone-800 hover:bg-stone-100 transition-colors ${
        compact ? 'p-1.5' : 'px-3 py-1.5 w-full justify-center'
      }`}
    >
      {neon ? (
        <Newspaper className="w-4 h-4" aria-hidden="true" />
      ) : (
        // a tiny prism spectrum: one glance tells you what Neon mode is
        <span className="flex h-4 items-end gap-[2px]" aria-hidden="true">
          {NEON_SPECTRUM.map((c, i) => (
            <span key={c.key} className="w-[3px] rounded-full" style={{ background: c.hex, height: `${8 + (i % 3) * 3}px` }} />
          ))}
        </span>
      )}
      {!compact && <span className={lang === 'ur' ? 'font-urdu' : ''}>{label}</span>}
    </button>
  );
};
```

### FILE 9/12 — `src/index.css` — MODE: FULL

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

### FILE 10/12 — `src/theme/neon.css` — MODE: FULL

```css
/*
 * NEON THEME: 7 neon rays on black.  Activated by <html data-theme="neon">.
 * Strategy: components keep their Gazette (light) classes; this file remaps those classes in one place.
 * These rules are unlayered, so they win over Tailwind's @layer utilities without !important.
 * Spectrum (red → violet) matches NEON_SPECTRUM in src/theme/useTheme.ts and the Prism of Shifa.
 */

:root {
  --crest-field: #FAF7F0;
  --crest-gold: #C5A059;
  --crest-ink: #14532D;
}

[data-theme='neon'] {
  --neon-red: #FF2D55;
  --neon-orange: #FF9F0A;
  --neon-yellow: #FFE600;
  --neon-green: #39FF14;
  --neon-cyan: #00F0FF;
  --neon-blue: #3D7BFF;
  --neon-violet: #BF5AF2;

  --n-bg: #000000;
  --n-surface: #0A0A12;
  --n-surface-2: #11111C;
  --n-line: #26263A;
  --n-text: #EDEDF5;
  --n-text-2: #C3C3D6;
  --n-muted: #8C8CA6;

  --crest-field: #05050A;
  --crest-gold: var(--neon-yellow);
  --crest-ink: var(--neon-green);

  color-scheme: dark;
}

[data-theme='neon'] body {
  background-color: var(--n-bg);
  background-image: radial-gradient(1200px 600px at 50% -10%, rgba(191, 90, 242, 0.12), transparent 60%),
    radial-gradient(900px 500px at 100% 100%, rgba(0, 240, 255, 0.07), transparent 60%);
  background-attachment: fixed;
  color: var(--n-text);
}

/* ---------- surfaces ---------- */
[data-theme='neon'] .bg-\[\#F6F1E7\] { background-color: var(--n-bg); }
[data-theme='neon'] .bg-white,
[data-theme='neon'] .bg-\[\#FFFDF7\] { background-color: var(--n-surface); }
[data-theme='neon'] .bg-\[\#FAF7F0\] { background-color: var(--n-surface-2); }
[data-theme='neon'] .bg-\[\#FAF7F0\]\/95 { background-color: rgba(17, 17, 28, 0.95); }
[data-theme='neon'] .bg-\[\#FAF7F0\]\/80 { background-color: rgba(17, 17, 28, 0.8); }
[data-theme='neon'] .bg-\[\#FAF7F0\]\/70 { background-color: rgba(17, 17, 28, 0.7); }
[data-theme='neon'] .from-\[\#FFFDF7\] { --tw-gradient-from: var(--n-surface); }
[data-theme='neon'] .via-\[\#FAF3E3\] { --tw-gradient-via: var(--n-surface-2); }
[data-theme='neon'] .to-\[\#FFFDF7\] { --tw-gradient-to: var(--n-surface); }
[data-theme='neon'] .bg-stone-100,
[data-theme='neon'] .bg-stone-200 { background-color: #181826; }
[data-theme='neon'] .bg-emerald-50,
[data-theme='neon'] .bg-emerald-100 { background-color: rgba(57, 255, 20, 0.08); }
[data-theme='neon'] .bg-amber-50,
[data-theme='neon'] .bg-amber-100 { background-color: rgba(255, 230, 0, 0.08); }

/* primary buttons / active nav: glowing outlines instead of solid dark fills */
[data-theme='neon'] .bg-emerald-900,
[data-theme='neon'] .bg-emerald-800 {
  background-color: rgba(57, 255, 20, 0.12);
  box-shadow: inset 0 0 0 1px var(--neon-green), 0 0 14px rgba(57, 255, 20, 0.35);
}
[data-theme='neon'] .bg-amber-800,
[data-theme='neon'] .bg-amber-900 {
  background-color: rgba(255, 159, 10, 0.14);
  box-shadow: inset 0 0 0 1px var(--neon-orange), 0 0 14px rgba(255, 159, 10, 0.35);
}
[data-theme='neon'] .bg-stone-800,
[data-theme='neon'] .bg-stone-900,
[data-theme='neon'] .bg-stone-950 {
  background-color: rgba(191, 90, 242, 0.14);
  box-shadow: inset 0 0 0 1px var(--neon-violet), 0 0 14px rgba(191, 90, 242, 0.35);
}
[data-theme='neon'] .bg-\[\#B91C1C\],
[data-theme='neon'] .bg-red-700,
[data-theme='neon'] .bg-red-800 {
  background-color: #2A0010;
  box-shadow: inset 0 -1px 0 var(--neon-red), 0 0 18px rgba(255, 45, 85, 0.45);
}
/* modal scrims */
[data-theme='neon'] .bg-stone-950\/50,
[data-theme='neon'] .bg-stone-950\/35 { background-color: rgba(0, 0, 0, 0.72); box-shadow: none; }

/* ---------- text ---------- */
[data-theme='neon'] .text-stone-950,
[data-theme='neon'] .text-stone-900,
[data-theme='neon'] .text-stone-800 { color: var(--n-text); }
[data-theme='neon'] .text-stone-700,
[data-theme='neon'] .text-stone-600 { color: var(--n-text-2); }
[data-theme='neon'] .text-stone-500,
[data-theme='neon'] .text-stone-400 { color: var(--n-muted); }
[data-theme='neon'] .text-emerald-700,
[data-theme='neon'] .text-emerald-800,
[data-theme='neon'] .text-emerald-900,
[data-theme='neon'] .text-emerald-950 { color: var(--neon-green); }
[data-theme='neon'] .text-amber-700,
[data-theme='neon'] .text-amber-800 { color: var(--neon-orange); }
[data-theme='neon'] .text-amber-900,
[data-theme='neon'] .text-amber-950 { color: var(--neon-yellow); }
[data-theme='neon'] .text-red-700,
[data-theme='neon'] .text-red-800 { color: var(--neon-red); }
[data-theme='neon'] .text-white { color: #FFFFFF; }

/* ---------- borders ---------- */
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

/* ---------- hovers ---------- */
[data-theme='neon'] .hover\:bg-stone-100:hover,
[data-theme='neon'] .hover\:bg-stone-200\/70:hover { background-color: #1D1D2E; }
[data-theme='neon'] .hover\:bg-amber-50:hover,
[data-theme='neon'] .hover\:bg-amber-100:hover { background-color: rgba(255, 230, 0, 0.14); }
[data-theme='neon'] .hover\:bg-emerald-100:hover { background-color: rgba(57, 255, 20, 0.14); }
[data-theme='neon'] .hover\:bg-emerald-800:hover { background-color: rgba(57, 255, 20, 0.22); }
[data-theme='neon'] .hover\:bg-stone-800:hover { background-color: rgba(191, 90, 242, 0.24); }
[data-theme='neon'] .hover\:text-stone-950:hover { color: #FFFFFF; }

/* ---------- forms ---------- */
[data-theme='neon'] input,
[data-theme='neon'] select,
[data-theme='neon'] textarea { color: var(--n-text); }
[data-theme='neon'] input::placeholder,
[data-theme='neon'] textarea::placeholder { color: var(--n-muted); }

/* ---------- gazette pieces ---------- */
[data-theme='neon'] .gold-card {
  background-color: var(--n-surface);
  border-color: rgba(255, 230, 0, 0.35);
  box-shadow: inset 0 0 0 3px var(--n-surface), inset 0 0 0 4px rgba(0, 240, 255, 0.35), 0 0 22px rgba(0, 240, 255, 0.08);
}
[data-theme='neon'] .rule-double { border-top-color: var(--neon-yellow); }
[data-theme='neon'] .hairline { border-color: var(--n-line); }
[data-theme='neon'] .font-gazette { text-shadow: 0 0 18px rgba(0, 240, 255, 0.18); }
[data-theme='neon'] .shadow-sm,
[data-theme='neon'] .shadow-md,
[data-theme='neon'] .shadow-xl { --tw-shadow-color: rgba(0, 240, 255, 0.12); }

/* inline SVG presentation colours used by charts and the honeycomb */
[data-theme='neon'] svg [fill='#FAF7F0'] { fill: var(--n-surface-2); }
[data-theme='neon'] svg [fill='#292524'],
[data-theme='neon'] svg [fill='#1C1917'] { fill: var(--n-text); }
[data-theme='neon'] svg [fill='#14532D'] { fill: var(--neon-green); }
[data-theme='neon'] svg [stroke='#C5A059'] { stroke: var(--neon-yellow); }
[data-theme='neon'] svg [stroke='#E7E0D2'] { stroke: var(--n-line); }

/* ---------- motion & accessibility ---------- */
@media (prefers-reduced-motion: reduce) {
  [data-theme='neon'] * { transition-duration: 0.01ms !important; }
}
@media (forced-colors: active) {
  [data-theme='neon'] * { box-shadow: none !important; text-shadow: none !important; }
}
```

### FILE 11/12 — `src/theme/useTheme.ts` — MODE: FULL

```ts
import { useCallback, useEffect, useState } from 'react';

export type ThemeName = 'gazette' | 'neon';

const KEY = 'ss_theme';
const META_COLOR: Record<ThemeName, string> = { gazette: '#F6F1E7', neon: '#000000' };

/** The 7 neon rays, in spectrum order (red → violet). Used by the theme and the Prism of Shifa. */
export const NEON_SPECTRUM = [
  { key: 'red', hex: '#FF2D55' },
  { key: 'orange', hex: '#FF9F0A' },
  { key: 'yellow', hex: '#FFE600' },
  { key: 'green', hex: '#39FF14' },
  { key: 'cyan', hex: '#00F0FF' },
  { key: 'blue', hex: '#3D7BFF' },
  { key: 'violet', hex: '#BF5AF2' },
] as const;

function initialTheme(): ThemeName {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'gazette' || saved === 'neon') return saved;
  } catch {
    /* storage blocked */
  }
  // First visit: follow the phone / Chromebook dark-mode setting.
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'neon' : 'gazette';
}

export function applyTheme(theme: ThemeName) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme === 'neon' ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLOR[theme]);
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeName>(initialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next: ThemeName = t === 'gazette' ? 'neon' : 'gazette';
      try {
        localStorage.setItem(KEY, next);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  return { theme, toggle };
}
```

### FILE 12/12 — `docs/aistudio-packs/PACK-05.md` — MODE: FULL

```markdown
# PACK-05 — Gazette + 7-Neon dark theme, new Gujranwala crest, theme toggle above crest

Cut from commit `63c6fde` → `33bd34d` on 2026-11-29T21:26:05+00:00.
Net change: 10 files, +371 / −14 lines (computed by git).

| File | Action | Mode | +/− | Target SHA-256 (12) |
|---|---|---|---|---|
| index.html | modify | FULL | +13/−1 | e2ced184518f |
| public/icon.svg | create | FULL | +9/−0 | dc5d32405cba |
| public/manifest.json | modify | FULL | +11/−0 | 7fc1072e363c |
| src/App.tsx | modify | PATCH | +4/−0 | 2922a5dc9c93 |
| src/components/Header.tsx | modify | PATCH | +14/−13 | 5dc37c1a428d |
| src/components/ShafiShifaCrest.tsx | create | FULL | +52/−0 | 17fcc8a428c7 |
| src/components/ThemeToggle.tsx | create | FULL | +40/−0 | c8a5b3c4054b |
| src/index.css | modify | FULL | +1/−0 | db88c01bb3ba |
| src/theme/neon.css | create | FULL | +170/−0 | f62a5b64dce5 |
| src/theme/useTheme.ts | create | FULL | +57/−0 | b5d350b7e44f |

Real line-by-line net change: `node scripts/verify-pack.mjs PACK-05 --diff`, or the GitHub Action job summary. Verification: open the preview with `?verify=PACK-05`.
```

## REPORT CONTRACT (your final message, exactly this shape)
```
PACK PACK-05 — APPLIER SELF-REPORT (unverified until the verifier page is pasted below)
Files written as instructed: <list the FILE numbers you wrote, e.g. 1,2,3>
Files NOT written or only partly written: <list with the reason, or NONE>
PATCH blocks I could not locate: <file + block number, or NONE>
Edits I made that were NOT in this pack: <must be NONE; if not NONE, list every one>
Packages installed: <must be NONE>
Next step for the human: open the preview URL with ?verify=PACK-05 and paste the VERIFIER REPORT here.
Expected manifest seal: 617c1733e132
```
Rules: no percentages, no "all good", no hash values, no summary of features. Only the facts above.

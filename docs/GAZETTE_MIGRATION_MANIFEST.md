# Shafi Shifa Medical Gazette — Migration Manifest v2 (verified against the code)

> **For Claude working in the GitHub repository.** Work through this file top to bottom, one phase per PR.
> Every task names the file, what is there today, and what to change it to.
> Audit date: 29 Nov 2026. Sources checked: live https://shafishifa.com/, repo `wajiha56/ShafiShifa-Website` @ `f4b43ab`, repo `wajiha56/shafishifa-app` @ `366e3f2`, the design brief, and the earlier Gemini manifest.

---

## 0. Read this first: which repo, and what is already done

### 0.1 Target repository
| Repo | What it is | Use it for this migration? |
|---|---|---|
| **`wajiha56/ShafiShifa-Website`** | Slim Gazette rewrite (≈3.4k lines in `src/`). Has the exact files the Gemini manifest names: `GatewayTicket.tsx`, `TopVerifiedSpecialistsRadialHub.tsx`, `SparkPremiumGatewayConsole.tsx`, `RegionalPresenceNodesSection.tsx`, `RegistrationPassesSection.tsx`, `Header.tsx`, `TopPrayerBanner.tsx`, `EcosystemModals.tsx` | ✅ **Yes, this is the target** |
| `wajiha56/shafishifa-app` | Full Play Store / TWA app (105 `.tsx` files, `styles/broadsheet-theme.css`, `ThemeContext`). The live site's gate-door splash markup (`theme-gazette`, "PUSH" doors) comes from this codebase. | Reference only. Port pieces from it (see Phase 2). |
| `wajiha56/Honey-Bee-Code-Studio-Website` (the one synced to the claude.ai Project) | Honeybee Code Studio agency site: black background, Batman font, `/onboarding` doctor wizard, `/studio`, `/learn` | ❌ Not the ShafiShifa site. It is only the **destination** of the "PMDC Doctor Onboarding" gateway (its `/onboarding` route). |

### 0.2 What the live site shows today (scraped 29 Nov 2026)
- Red Rescue 1122 banner at the top, with **Call 1122** and **Dismiss**.
- Full-screen **"Gate of Gujranwala" splash**: two teal doors with gold "PUSH" handles over a maroon (`#9C2B1F`) background, بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم, "VIP HEALTHCARE CORRIDOR • شاہی طبی راہداری", "City of Pehlwans • Industrial Heart • Divisional Clinical Registry", a cream **VIP Admission Ticket № GJW-2026-VIP**, an English / اردو (recommended) language picker, a "⚡ Fast-Track VIP Admission (Direct)" button, a "⚡ Enter Directory" skip button, and "Powered by Honeybee Code Studio • Since 2026".
- Inside the splash: Gazette theme on `bg-[#fdfbf7]` with `text-[#1c1917]`.
- Leftover dark/blue values in the shell: `<body class="bg-[#010612] …">`, `theme-color #0284c7`, meta description still spelled **"ShifaPharm"**.

### 0.3 Gemini's "complete" claim vs the actual code
Gemini said everything was implemented. The repo shows that is **only partly true**:

| Brief item | Status in `ShafiShifa-Website` |
|---|---|
| Cream parchment bg `#F6F1E7` / `#FAF7F0` | ✅ Done (`index.css`, `App.tsx`) |
| 5-font stack (Playfair, Newsreader, Noto Nastaliq Urdu, Plus Jakarta Sans, Courier Prime) | ✅ Loaded in `index.html`; `.font-urdu`, `.font-gazette`, `.font-courier` exist. ⚠️ Not set up as Tailwind `@theme` tokens. |
| Fixed left sidebar + mobile drawer | ✅ Done (`Header.tsx`) |
| Red 1122 banner pinned at top | ✅ Done (`TopPrayerBanner.tsx`). ⚠️ Not dismissible (live one is). |
| Hero "Gujranwala Divisional Healthcare Corridor & Medical Heritage" + 40/240/36 stats | ✅ Done |
| **9 Dimensions of Health in a honeycomb (An-Nahl)** | ❌ **Still "9 Pillars of Health" in a circular wheel** |
| Gujranwala heritage **crest** (Pehlwan + olive leaf, antique gold) | ❌ Still uses the generic `/logo-192.png` |
| **Kids characters** (Leo Aliyan, Arham, Lize Vania Wednesday) | ❌ Nowhere in the code |
| Pediatric whimsical gold cards | ❌ Missing |
| "Recommended Trusted & Verified Doctors" title | ✅ Done |
| Doctor cards with **portrait photo, gold frame, priority booking pass** | ⚠️ Partial: PMDC no., hospital, PKR fee are there; no portrait, no gold frame, no pass design |
| **Department-specific card styling** (Derm/Cardio/Peds…) | ❌ All 40 departments use one identical card |
| ShafiPharm Express spelling | ⚠️ English correct in UI; Urdu still says **شفا فارم**; constant named `SHIFA_PHARM_CATALOG`; meta + `manifest.json` say **ShifaPharm** |
| Device pictures (Accu-Chek, Omron, Littmann, oximeter, nebulizer) | ⚠️ Products exist as text only; **no images** |
| Clicking a product/price **links to shafipharm.com** | ❌ Only adds to an internal cart |
| 22 AHPC Allied disciplines | ✅ Done (22 entries in `ALLIED_HEALTH_DISCIPLINES`) |
| **6-Stage Hospital Flow** with Day 3/7/14 | ❌ **Still 5 stages** (`FIVE_STAGES`) |
| 36 UC nodes, East/West/North | ✅ Done (`zones.json`: 12/12/12, with lat/lng and `/uc/:slug` links, server-rendered) |
| **Hexagonal beehive wall** for the nodes | ❌ Rendered as a dot map + list, not a honeycomb |
| Neighbor corridors (Daska, Sialkot, Pasrur, Hafizabad) **plotted** | ❌ Only mentioned in text, not in `zones.json` or on the map |
| Doctor onboarding → **Honeybee Code Studio portal** | ❌ Opens an internal modal; no link to Honeybee |
| PMDC & PHC compliance seals in footer | ⚠️ Only the text "PMDC & PHCC Aligned" in the masthead; no seals |
| Legal pages (Disclaimer, Privacy, Terms, Contact, Delete Account) | ✅ Done (`App.tsx` route switch) |
| Epidemiological Gazette (Dengue, smog/AQI, typhoid, heatwave) | ✅ Done |

**Rule for every phase:** follow the owner's standing rule. **Never delete earlier content or pathways.** When something is replaced (e.g. 9 Pillars → 9 Dimensions), keep the old data as a secondary layer, a toggle, or an archive export. Compact later, not now. Where there is a choice, the options are listed and the **middle way is marked ⭐**.

---

## Phase 1 — Brand hygiene and theme tokens (small, safe PR)

### 1.1 Spelling: ShafiPharm everywhere
| File | Today | Change to |
|---|---|---|
| `index.html` lines 8, 13 (meta description, og:description) | `ShifaPharm online pharmacy` | `ShafiPharm Express online pharmacy` |
| `public/manifest.json` → `description` | `ShifaPharm` | `ShafiPharm Express` |
| `src/data/departments.ts:168` | `export const SHIFA_PHARM_CATALOG` | `export const SHAFIPHARM_CATALOG` (keep `export const SHIFA_PHARM_CATALOG = SHAFIPHARM_CATALOG;` as a deprecated alias so nothing breaks) |
| `src/components/SparkPremiumGatewayConsole.tsx` lines 15, 180 | `SHIFA_PHARM_CATALOG` | `SHAFIPHARM_CATALOG` |
| `GatewayTicket.tsx:33`, `GatewayTicket.tsx:52`, `SparkPremiumGatewayConsole.tsx:123` (Urdu) | `شفا فارم` | `شافی فارم ایکسپریس` (or `شافی فارم` where space is tight) |
| Live deploy shell (also check `shafishifa-app/index.html`) | `<body class="bg-[#010612] text-slate-100">`, `theme-color #0284c7` | `bg-[#F6F1E7] text-[#1C1917]`, `theme-color #F6F1E7` (the Website repo already has `#F6F1E7`, so redeploying from this repo fixes it) |

### 1.2 Make the Gazette palette and fonts real Tailwind v4 tokens (`src/index.css`)
Add a `@theme` block so components can use `bg-parchment`, `border-gold`, `font-gazette` and so on, instead of hard-coded hex values:
```css
@theme {
  --color-parchment: #F6F1E7;
  --color-parchment-surface: #FAF7F0;
  --color-ink: #1C1917;
  --color-gold: #D4AF37;
  --color-gold-antique: #C5A059;
  --color-gold-deep: #996515;
  --color-rescue: #B91C1C;
  --color-heritage-maroon: #9C2B1F;   /* gate splash, ported from live */
  --color-heritage-teal: #0F6E6E;     /* gate doors, ported from live */
  --font-gazette: "Playfair Display", "Newsreader", Georgia, serif;
  --font-news: "Newsreader", Georgia, serif;
  --font-urdu: "Noto Nastaliq Urdu", serif;
  --font-sans: "Plus Jakarta Sans", system-ui, sans-serif;
  --font-courier: "Courier Prime", ui-monospace, monospace;
}
```
- Keep the existing `.font-urdu` (line-height 2.1), `.font-gazette` and `.font-courier` classes as they are (back-compat).
- Add a **subtle newsprint texture**: an inline SVG noise `background-image` at 3–4% opacity on `body`, plus `.hairline` (1px `#D6CEBE`) and `.rule-double` (double gold rule) utilities for broadsheet column dividers.
- Add a `.gold-card` utility: `bg-parchment-surface border border-gold/60 shadow-[inset_0_0_0_3px_#FAF7F0,inset_0_0_0_4px_rgba(212,175,55,.45)] rounded-xl`. This gives the "vintage gold-bordered card" double-frame look. Then **gradually** swap `border-stone-300 bg-white` cards to `.gold-card`.

### 1.3 Banner
- `TopPrayerBanner.tsx`: add a **Dismiss** button (like live), saved in `sessionStorage` so it comes back on the next visit. Keep the Ash-Shu'ara 26:80 line (وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ).
- Rename the component to `EmergencyBanner` and keep `TopPrayerBanner` as a re-export. The current name is misleading.

---

## Phase 2 — Gate of Gujranwala splash (bring the live entrance into this repo)

The live site has a gate-door entrance that this repo does not. Port it from `shafishifa-app` (search there for `PUSH` / `Gate of Gujranwala`).

New file: `src/components/GujranwalaGateSplash.tsx`. Content to keep, word for word from live: Bismillah, VIP corridor chip, "Gate of Gujranwala", "City of Pehlwans • Industrial Heart • Divisional Clinical Registry", VIP Admission Ticket № GJW-2026-VIP, EN / اردو picker (sets `lang` in `App.tsx`), Fast-Track button, Enter Directory skip, "Powered by Honeybee Code Studio • Since 2026".

Pathways for **when the splash shows**:
- A. Every visit (current live behaviour). Pretty, but it slows down repeat visitors and the Play Store TWA.
- ⭐ **B. First visit only.** Show the splash once, store `ss_gate_passed` in `localStorage`, and add a small "Re-enter the Gate" link in the sidebar footer.
- C. Never auto-show, only from the sidebar link.

Requirements: honour `prefers-reduced-motion` (skip the door animation), make the doors keyboard-accessible (`Enter` opens them), and make sure the 1122 banner stays **above** the splash (it does on live; keep `z-50` on the banner and `z-40` on the splash).

---

## Phase 3 — Crest / logo

The brief asks for a custom vintage crest: a Gujranwala Pehlwan (wrestler) silhouette with a medical olive-leaf wreath in antique gold.

- New file: `src/components/ShafiShifaCrest.tsx` as an inline SVG. Shield or roundel outline in `#C5A059`, an olive wreath on both sides, a Pehlwan figure or crossed *gurz* (wrestling clubs) in the centre, a small Rod-of-Asclepius or crescent-and-leaf at the top, and a ribbon reading "SHAFI SHIFA · GUJRANWALA". Use one ink colour plus gold so it prints cleanly in the broadsheet style.
- `shafishifa-app/src/components/ShafiShifaLogo.tsx` already exists. **Check it first** and extend it rather than starting from zero.
- Replace `<img src="/logo-192.png">` in `Header.tsx` (two places) with `<ShafiShifaCrest />`. Regenerate `public/logo-192.png` and `logo-512.png` from the SVG so the PWA icon matches. **Keep the old PNGs** as `logo-legacy-192.png` and `logo-legacy-512.png`.
- Pathways: A. Code-drawn SVG only. ⭐ **B. Code-drawn SVG now, swapped for a designer-made SVG later through the same component.** C. Wait for designer artwork.

---

## Phase 4 — 9 Pillars → 9 Dimensions of Health (honeycomb, Surah An-Nahl)

### 4.1 Data
Create `src/data/nineDimensions.ts`. **Do not delete `NINE_PILLARS`.** Move it to `src/data/ninePillars.legacy.ts` and link each Dimension to its old Pillar, so the clinical routing (`gatewayTarget`) carries over.

Proposed mapping (owner to confirm the names; ⭐ = suggested default):

| # | Dimension (EN / UR) | Wisdom layer | Clinical taxonomy layer (from the old Pillar) | gatewayTarget |
|---|---|---|---|---|
| 1 | Physical / Somatic — جسمانی | Body as an *amanah* (trust) | Pillar 1 Somatic & Internal Care | `directory` |
| 2 | Nutritional — غذائی | Honey & the "drink of varying colours" (An-Nahl 16:69) | Pillar 5 ShafiPharm & Diagnostics + clinical nutrition | `shafipharm` |
| 3 | Mental & Emotional — ذہنی و جذباتی | Tranquillity of hearts | Pillar 4 Mental & Behavioral | `matchmaker` |
| 4 | Spiritual — روحانی | Shifa in remembrance | Pillar 9 Medical Heritage & Ethics | `flow` |
| 5 | Family, Maternal & Child — خاندانی، زچہ و بچہ | Mercy within the household | Pillar 2 Maternal & Child Health (**home of the kids characters**) | `directory` |
| 6 | Functional & Rehabilitative — بحالی | Strength after weakness | Pillar 6 Allied Rehabilitation | `allied` |
| 7 | Environmental — ماحولیاتی | Stewardship of earth, air, water | Pillar 7 Preventive & AQI Shield | `matchmaker` |
| 8 | Social & Community — سماجی | The hive as an *ummah*: each bee serves the colony | Pillar 8 Regional UC Network | `nodes` |
| 9 | Acute & Protective — حفاظتی / ہنگامی | Preservation of life | Pillar 3 Surgical & Trauma + Rescue 1122 | `flow` |

Each record: `{ id, titleEn, titleUr, wisdomEn, wisdomUr, scriptureRef, clinicalEn, legacyPillarId, gatewayTarget, color, icon }`.

### 4.2 Scripture
- Anchor text: **Surah An-Nahl 16:68–69**. Show the Arabic in `font-urdu` (or a proper Arabic Naskh font, see the note below), the reference "النحل ١٦:٦٨–٦٩", and only the key phrase **فِيهِ شِفَاءٌ لِّلنَّاسِ** in the centre cell.
- Store Arabic text exactly as in the Mushaf (Uthmani script from a trusted source such as Tanzil). **Do not let an AI type Quranic text from memory.** Copy it from the source and have a qualified person check it before merge.
- For translations, use one the owner has rights to, and name it on the page.
- Typography note: Nastaliq is meant for Urdu. For Quranic Arabic, add **Amiri** or **Noto Naskh Arabic** (`--font-quran`) and keep Nastaliq for the Urdu glosses.
- Any "traditional healing wisdom" (Tibb-e-Nabawi) claim shown next to clinical content needs a short note: "Traditional wisdom; not a substitute for PMDC medical advice."

### 4.3 Honeycomb layout (`GatewayTicket.tsx`, right column)
Replace the circular SVG wheel with 9 hexagon cells. Pathways:
- ⭐ **A. 3–3–3 offset honeycomb.** Three rows of three flat-top hexes, the middle row shifted half a cell. The centre cell (#5) carries the An-Nahl phrase plus its own dimension. Symmetrical and responsive.
- B. 1 + 8 ring. Centre medallion plus 8 cells around it (needs an irregular ring; harder to make responsive).
- C. Keep the radial wheel, give each segment a hexagonal outline, add a toggle "Wheel / Honeycomb". This also preserves the old view.

Behaviour to keep from the current wheel: click a cell to set the active item, the details box underneath, "Explore Service →" calls `onSelectGateway` and scrolls to `#gateways`. Add an "Old view: 9 Pillars" toggle (legacy layer, per the owner's never-discard rule). Give each hex `role="button"`, `tabIndex=0`, and an `aria-label` with both languages. Rename the headings and aria-labels (lines 180, 189, 247, 265) from "Pillar(s)" to "Dimension(s)".

---

## Phase 5 — Doctors roster upgrades (`TopVerifiedSpecialistsRadialHub.tsx`)

### 5.1 Newspaper-style vintage doctor card
New file: `src/components/cards/GazetteDoctorCard.tsx`, used by both the featured strip and the department roster.
- **Portrait:** small oval or square photo in a gold frame (`ring-2 ring-gold ring-offset-2 ring-offset-parchment-surface`) with a light sepia filter (`sepia-[.25]`).
- **Data:** PMDC no. (Courier), qualifications, hospital chamber, timings, fee **in PKR** (Courier, tabular), 24/7 badge.
- **Priority Booking Pass:** the "Book" button becomes a perforated ticket stub (dashed left border, № serial in Courier, matching the live VIP ticket look).
- Masthead-style tag line: "SHAFI SHIFA RECOMMENDED · TRUSTED & VERIFIED".

⚠️ **Integrity rule. Must not be skipped.** Every doctor in `departments.ts` is generated (`isSample: true`) with invented names and PMDC numbers. Until real, consented, verified records exist:
- Keep the visible **"Sample"** label (already there; do not remove it).
- **Do not** add real-looking photos to sample doctors. Use a neutral monogram or silhouette placeholder in the gold frame.
- Only show a photo and the "Verified" badge when the record has `isSample: false`, `pmdcVerifiedAt` set, and `photoConsent: true`. Add these fields to `DoctorProfile` (`src/shared/doctorFields.ts` and `departments.ts`).
- Showing invented doctors as "verified" with photos would mislead patients and could breach PMDC/PHC rules.

### 5.2 Department-specific card skins
Add `cardSkin` to `ClinicalDepartment` and a `src/components/cards/skins.ts` map. `GazetteDoctorCard` reads the skin from its department.

| Skin | Departments | Frame motif |
|---|---|---|
| `cardio` | Cardiology, Cardiac Surgery | Gold border with a thin ECG/heart-rhythm trace SVG along the top edge |
| `derma` | Dermatology, Aesthetics | Soft skin-texture / dotted-grain frame, rose-gold tint (`#C9A27E`) |
| `peds` | Pediatrics, Neonatology/NICU, Pediatric Surgery | Rounded corners (`rounded-3xl`), playful scalloped gold edge, small stars/clouds, kids character avatar badge (Phase 6) |
| `neuro` | Neurology, Neurosurgery, Psychiatry | Fine neural-line filigree |
| `ortho` | Orthopedics, Physio-linked | Bone/joint corner brackets |
| `obgyn` | Obstetrics & Gynecology | Crescent-and-vine border |
| `eye-ent` | Ophthalmology, ENT | Concentric-ring corner seal |
| `default` | All others | Standard `.gold-card` double frame |

Pathways: A. All 40 departments get a unique skin. ⭐ **B. About 8 skin families as in the table, plus default.** C. Only Cardio, Derma and Peds now, as the brief's examples.

---

## Phase 6 — Kids-friendly characters (Shafi Shifa Notebook)

New file: `src/data/characters.ts` plus `src/components/kids/CharacterBadge.tsx` and `KidsCornerSection.tsx`.

| Character | Role | Where it appears |
|---|---|---|
| **Leo Aliyan** | Sensory Motor & Focus Guide | Allied: Occupational Therapy, Physio (DPT), pediatric neurology cards |
| **Arham** | Level 1 Speech & Urdu Phonics Reader | Allied: Speech & Language Pathology, Audiology; Urdu phonics tips in the Kids Corner |
| **Lize Vania Wednesday** | Pediatric Wellness Companion | Pediatrics/NICU skin, Dimension #5 (Family, Maternal & Child), vaccination/dengue tips for kids |

- **Artwork assets are needed** in `public/characters/` (`leo-aliyan.svg|webp`, `arham.*`, `lize-vania-wednesday.*`). These are the owner's own characters, so use the Notebook artwork. Until it is supplied, use simple friendly SVG placeholders (initials in a gold-scalloped circle).
- Kids Corner section: whimsical gold-bordered cards (`peds` skin), large tap targets, bilingual one-line tips, no data collection from children.
- Pathways for placement: A. Only a separate Kids Corner section. ⭐ **B. A Kids Corner section plus character badges on the relevant department and allied cards.** C. Characters across the whole site.

---

## Phase 7 — ShafiPharm Express (`SparkPremiumGatewayConsole.tsx` + `departments.ts`)

### 7.1 Device pictures
- Add `imageUrl` and `alt` to `PharmacyProduct` for the 5 hardware items (Accu-Chek Active, Omron HEM-7120, Littmann Classic III, fingertip pulse oximeter, compressor nebulizer) plus the Dengue care pack.
- Put the images in `public/shafipharm/`. ⚠️ Use your own product photos, or images that ShafiPharm or the distributor licenses for use. Do not hot-link manufacturer or marketplace images. Brand names in text are fine.
- Card layout: image on top in a gold-hairline frame on parchment, then name, Urdu name, struck-through original price, subsidized price.

### 7.2 Click-through to shafipharm.com
- New file `src/config.ts`: `export const SHAFIPHARM_BASE_URL = 'https://shafipharm.com';`
- Add `shafipharmSlug` (or `shafipharmUrl`) per product. Make the **product image, name and price** links: `href={\`${SHAFIPHARM_BASE_URL}/product/${slug}?utm_source=shafishifa&utm_medium=gazette\`}` with `target="_blank" rel="noopener"`. **Confirm the real URL pattern on shafipharm.com first.** Until then, link to the store home.
- Pathways for the existing internal cart:
  - A. Remove the cart; everything goes to shafipharm.com.
  - ⭐ **B. Keep both.** Image, name and price open shafipharm.com; the **Add** button keeps the internal cart / prescription-OCR dispatch modal. A "Checkout on ShafiPharm" button in `PharmacyDispatchModal` passes the cart over.
  - C. Keep the internal cart only (the current state).
- Keep: 50% subsidy pricing, flat Rs. 100 delivery across 166 UCs, Upload Prescription (OCR).

---

## Phase 8 — 5-Stage → 6-Stage Hospital Flow

Every place that must change:

| File:line | Today | Change to |
|---|---|---|
| `SparkPremiumGatewayConsole.tsx:33` | `const FIVE_STAGES = [...]` (5 items) | `const SIX_STAGES = [...]` (6 items below). Keep `FIVE_STAGES` exported as a legacy constant. |
| `SparkPremiumGatewayConsole.tsx:59` | `'5-Stage Flow'` | `'6-Stage Flow'` |
| `SparkPremiumGatewayConsole.tsx:249` | `5-Stage Hospital Flow & Cross-UC Referral Protocol` | `6-Stage Hospital Flow & Cross-UC Referral Protocol` |
| `SparkPremiumGatewayConsole.tsx:256` | `FIVE_STAGES.map` | `SIX_STAGES.map`; grid becomes `lg:grid-cols-6` (or 3×2 on `md`) |
| `GatewayTicket.tsx:64-65` | `5 مراحل ہسپتال فلو` / `5-Stage Hospital Flow`, meta `Intake to Doorstep Exit` | `6 مراحل ہسپتال فلو` / `6-Stage Hospital Flow`, meta `Intake → Day 14 Recovery` |
| `App.tsx:237` comment | `5-Stage Flow` | `6-Stage Flow` |

```ts
const SIX_STAGES = [
  { stage: '01', title: 'UC-Zonal Intake & AI Triage', titleUr: 'یونین کونسل انٹیک و اے آئی ٹرائیج', detail: 'Voice or text symptom intake matched to your Union Council node.' },
  { stage: '02', title: 'PMDC Specialist Consultation', titleUr: 'پی ایم ڈی سی ماہر مشاورت', detail: 'Verified junior review & senior consultant escalation.' },
  { stage: '03', title: 'Allied Diagnostics & IPD/OPD Clinical Care', titleUr: 'تشخیص اور او پی ڈی/آئی پی ڈی نگہداشت', detail: 'Lab sampling, imaging, and hospital ward coordination.' },
  { stage: '04', title: 'In-Lounge Observation & Rehabilitation', titleUr: 'مشاہدہ و بحالی', detail: 'DPT physiotherapy, nutrition, and vitals telemetry.' },
  { stage: '05', title: 'Discharge & Doorstep Express Delivery', titleUr: 'ڈسچارج و گھر تک ترسیل', detail: 'Digital summary + ShafiPharm Express flat Rs. 100 doorstep delivery.' },
  { stage: '06', title: 'Follow-up & Recovery Check-in', titleUr: 'فالو اپ و صحتیابی چیک اِن', detail: 'Automated check-ins on Day 3, Day 7 and Day 14 after discharge.', checkpoints: [3, 7, 14] },
];
```
- Stage 06 UI: three small dated milestone dots (D3 · D7 · D14) under the stage card.
- Back end (optional, later PR): `server.ts` already has WhatsApp webhook routes (`/api/whatsapp/webhook`). A follow-up scheduler can enqueue D3/D7/D14 messages after an appointment is marked discharged. Pathways: A. UI only. ⭐ **B. UI now plus a `followups` Firestore collection written at discharge (no sending yet).** C. Full automated WhatsApp sending (needs consent and opt-out text).

---

## Phase 9 — Regional Mesh: 36 nodes as a beehive wall (`RegionalPresenceNodesSection.tsx`)

What already works: 36 nodes, 12 per segment, real lat/lng, an SVG projection map, segment filter, `/uc/:slug` server-rendered pages, and a sitemap.

Changes:
1. **Hexagonal beehive wall:** add a second view next to the coordinate map. Three honeycomb blocks (East, West, North), each 12 hexes (for example 4-4-4 offset rows). Each hex: Urdu + English name, tehsil, a verified dot, and a link to `/uc/{slug}`.
   - Pathways: A. Replace the map with the wall. ⭐ **B. Toggle "Beehive Wall / Coordinate Map", defaulting to the wall.** C. Show both stacked.
2. **Neighbor corridors:** add Daska, Sialkot, Pasrur and Hafizabad to `src/data/zones.json` with `"segment": "Corridor"`, `"isCorridor": true`, and real coordinates (verify each). Draw them as outlined (not filled) hexes and as hollow markers on the map. They must **not** be counted in "36 City Nodes": keep the headline at 36 and label the extra ones "+4 neighbor corridors". Add `'Corridor'` to the segment filter type.
3. Make sure `server/ucPages.ts` and the sitemap either include the corridor slugs or skip them on purpose.
4. Keep the copy "36 City Nodes · 166 Union Councils" (both numbers are used in different places; they describe different things).

---

## Phase 10 — Passes, onboarding gateway, trust footer (`RegistrationPassesSection.tsx`, `App.tsx`)

### 10.1 PMDC doctor onboarding → Honeybee Code Studio
- Config: `export const HONEYBEE_ONBOARDING_URL = 'https://<honeybee-domain>/onboarding';`. The Honeybee repo serves the `DoctorOnboardingWizard` at `/onboarding`. **The owner must supply the production domain.**
- Pathways:
  - A. "Apply as PMDC Doctor" goes straight to Honeybee.
  - ⭐ **B. Keep the internal `DoctorRegistrationModal` as a short intro (who qualifies, SHAFI50 promo, what documents are needed) and end it with "Continue to secure credentialing on Honeybee Code Studio →", which opens `HONEYBEE_ONBOARDING_URL?ref=shafishifa&promo=SHAFI50`.**
  - C. Keep the internal modal only (the current state).
- Label the card "Gateway · Secure Institutional Credentialing by Honeybee Code Studio".
- The Civilian Health Pass stays internal (Firebase), as now.

### 10.2 Trust footer
- Add seal badges: "PMDC registration verified per profile" and "Punjab Healthcare Commission (PHC) compliance". ⚠️ Use **text badges or your own seal-style graphics**. Do not copy the official PMDC/PHC logos unless you have permission, and only claim the specific registration the business actually holds.
- The footer already links all five legal routes (`/medical-disclaimer`, `/privacy-policy`, `/terms`, `/contact`, `/delete-account`). Keep them, and put the seals in the same footer row.
- Masthead text "PMDC & PHCC Aligned" (`GatewayTicket.tsx`): fix the acronym to **PHC** (Punjab Healthcare Commission) unless "PHCC" is intended.

---

## Phase 11 — Broadsheet finishing touches (all sections)
- **Masthead:** above the hero, add a full-width nameplate "THE SHAFI SHIFA MEDICAL GAZETTE" in Playfair Display Black, with a double gold rule under it, plus a dateline row in Courier: `Gujranwala Division · {today in English + Hijri} · Vol. I · No. {issue}`.
- **Columns:** section intros in two newspaper columns on `lg` (`columns-2 gap-8` with a `.hairline` divider).
- **Section kickers:** small-caps labels such as "CLINICAL DESK", "PHARMACY DESK", "REGIONAL DESK", "PUBLIC HEALTH BULLETIN".
- **Urdu mode:** when `lang==='ur'`, set `dir="rtl"` on `<main>` and mirror the sidebar to the right (today only some headings switch).
- **Accessibility:** check contrast of gold (`#C5A059`) text on parchment. It **fails** for body text, so use gold for borders and ornaments and ink or `#996515` for text.

---

## Phase 12 — QA checklist (run before each merge)
- [ ] `npm run lint` (tsc) and `npm run test` (vitest) pass. Add tests for: SIX_STAGES has 6 items with checkpoints [3,7,14]; nineDimensions has 9 with a legacyPillarId each; zones = 36 non-corridor + 4 corridor; every product has a shafipharm link.
- [ ] `grep -rn "ShifaPharm\|شفا فارم\|5-Stage\|Pillars of Health" src index.html public` returns nothing outside `*.legacy.ts`.
- [ ] Lighthouse mobile: no layout shift from the splash; PWA icon updated.
- [ ] The 1122 banner shows above everything, including the splash and modals.
- [ ] Sample doctors still say "Sample" and have no photos.
- [ ] Quranic text checked against the Mushaf by a qualified person.
- [ ] Redeploy, then confirm the live `<body>` class and `theme-color` no longer contain `#010612` / `#0284c7`.

---

## Open inputs needed from the owner
1. Honeybee Code Studio production domain (for `HONEYBEE_ONBOARDING_URL`).
2. shafipharm.com product URL pattern and slugs.
3. Character artwork for Leo Aliyan, Arham, Lize Vania Wednesday.
4. Product photos (owned or licensed).
5. Confirm the 9 Dimension names in §4.1.
6. Crest direction: Pehlwan figure vs crossed *gurz* clubs.
7. Real verified doctor records (name, PMDC no., photo consent) to replace samples.
8. Is the live site deployed from `ShafiShifa-Website` or `shafishifa-app`? (The live splash markup matches `shafishifa-app`.) Pick one as the source of truth so changes are not made twice.

## Suggested PR order
1 → 8 → 4 → 7 → 5 → 9 → 10 → 2 → 3 → 6 → 11. Wording, counts and correctness first; visuals that need artwork last.

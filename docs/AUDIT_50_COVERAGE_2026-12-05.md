# The 50-point UX audit: what the repo already had, what this branch adds, what is left (5 Dec 2026)

Source: the Gemini UX audit (AUDIT-01 to AUDIT-50) and its "verbatim code payload".
Most of the payload had already landed in PR #21 (Phases 1–6) and grown since, so the payload was **not** pasted
over the repo. That would have cut working code: for example LiveGujranwalaPage.tsx from 675 to 330 lines, and
the WhatsApp command parser would have been swapped for one with a different API. Instead every item was checked
against the code and only the gaps were filled.
The Urdu brand stays **شافی شفا** (confirmed by the owner); the payload's other spelling was not used.

Status: **Had** = already in the repo · **Added** = this branch · **Part** = partly there · **Left** = not done yet.

| # | Item | Status | Where / note |
|---|---|---|---|
| 01 | Urgent care first, browsing later | Had | `triage-first` block in App.tsx; care / heritage PageSwitch |
| 02 | Shafi Farm and ShafiPharm kept apart from the directory | Had | "ShafiPharm opening soon"; Farm showcase in its own edition |
| 03 | Bottom sheets close on Android back | Had | `src/lib/sheetHistory.ts` + test |
| 04 | Merge prayer banner and launch banner into one strip | Left | Layout change across App.tsx and the radial hub; see options below |
| 05 | Search first, everyday specialties | Had | ClinicianSearchPanel opens the page |
| 06 | Live status is the strongest thing on a card | Had | ClinicalStatusBadge, honest "call to confirm" |
| 07 | Radial hub on desktop, list on mobile | Left | Hub is not gated by screen width yet |
| 08 | Neighbourhood names, not codes | Had | zones.json names in RegionalPresenceNodesSection |
| 09 | One geometric picture, not five | Part | Legacy diagrams are out of the home page; files kept |
| 10 | Warmer pass names, share a pass | Part | AdmitCard shares on WhatsApp; the "Console" name is the owner's call |
| 11 | Clinical and heritage fonts kept apart | Had | fonts-clinical.css / fonts-heritage.css (Phase 1) |
| 12 | Nastaliq line height, logical CSS | Had | ClinicalZone tokens |
| 13 | Calm dark theme, follows the phone | Had | neon.css, prefers-color-scheme |
| 14 | Heritage wing loads late | Had | Lazy eras and heritage styles (Phase 4) |
| 15 | "What's inside" on care kits | Had | Kit items and "for whom" in ShafiFarmShowcase |
| 16 | 135% text, recent doctors under search | Part | TextSize exists; recent doctors not under search yet |
| 17 | Calm offline note, reduced motion | Had | Offline roster banner; reduced-motion rules |
| 18 | AI Studio prototypes out of public/ | Had | Now in docs/aistudio-reference |
| 19 | PMDC proof, portraits when no photo | Part | PMDC badge done; doctor-male/female.webp not used in the sheet yet |
| 20 | Calculators lead to a doctor | **Added** | BMI out of range → "Talk to a physician about weight" (due date already linked) |
| 21 | Send the pass to WhatsApp | Part | Share link on AdmitCard; no server send yet |
| 22 | No empty promo box | Had | Promo is shown as text, not an empty field |
| 23 | 10-foot TV text | **Added** | Smallest TV text raised to 1.25vw (24px on 1920px) |
| 24 | One-tap Open / Break / Closed for reception | Left | Admin panel edits the directory; status changes go by WhatsApp today |
| 25 | One Mizan dashboard with EN / اردو switch | Left | |
| 26 | Android TWA: safe areas, no pull-to-reload | **Added** | `overscroll-behavior-y: contain`; viewport-fit was already set |
| 27 | Placeholders while the roster loads | **Added** | Card-shaped placeholders in LiveGujranwalaPage |
| 28 | Seasonal notice leads to doctors | Had | SeasonalNotice links into the directory |
| 29 | Share a family keepsake | Had | FamilyKeepsake share |
| 30 | Tests guard the UX | Had + **Added** | Phase 6 CI guards; new tests for 37 and 48 |
| 31 | /uc pages keep the area in the heading | Had | server/ucPages.ts |
| 32 | No sample doctor shown as open; night fallback | Had | honestDefaults tests; nearest-cover fallback |
| 33 | One calm privacy line under phone fields | **Added** | `PhonePrivacyNote` on all four phone fields. **Check the wording matches the privacy policy before merge.** |
| 34 | Calm error screen with 1122 | **Added** | ErrorBoundary: reload, Rescue 1122, details folded away. OG tags were already there |
| 35 | Lazy chunks, cache headers | Had | vite manualChunks, nginx immutable assets |
| 36 | Brand names in one place | **Added** | `BRAND` in src/config.ts; existing strings not moved yet |
| 37 | Forgiving WhatsApp words for reception | **Added** | `normalizeClinicCommand.ts`: khula/کھلا, band/بند, late/تاخیر 30, namaz/نماز. A shift id is still required |
| 38 | Honeybee lock stays green | Had | honeybee/ untouched; Action runs on the PR |
| 39 | Roman Urdu and symptom search words | Had | src/data/searchAliases.ts |
| 40 | Call / Directions / WhatsApp in thumb reach | **Added** | Sticky three-button bar in DoctorDetailSheet |
| 41 | AI answers shown as a calm specialty card | Left | |
| 42 | Build on the 29 Nov audit, don't undo it | Had | Nothing from it reverted |
| 43 | 40 departments in 8 care groups | Had | PR #24 |
| 44 | No silent Urdu voice | Had | speech.ts falls back to English and says why |
| 45 | Undo a wrong status, no stale overwrite | Part | Goes with 24 |
| 46 | Keyboard and 3-button nav never cover buttons | **Added** | `interactive-widget=resizes-content`; safe-area padding on the triad |
| 47 | Blackletter only for short mastheads | Had | Only the `--mast` masthead uses it |
| 48 | Slow AI never blocks a patient | **Added** | 8 s timeout with safe fallback on every Gemini call. Edge caching N/A: the public roster reads Supabase directly and the only roster GET is the admin list, which must not be cached |
| 49 | Lighter reference screenshots | Left | Converting would replace the original PNGs |
| 50 | Share with family | Had + **Added** | FamilyTriageShareCard; also the third triad button |

Totals: 25 had, 2 had and extended, 11 added, 6 part, 6 left (50).

## Left: options (⭐ middle way)
- **04 one banner strip.** A. Merge both banners into one component. ⭐ **B. Keep both, but show the launch banner only when the prayer strip is dismissed or absent.** C. Leave as is.
- **07 radial hub on mobile.** A. Hide the hub below 768px. ⭐ **B. Show the list first on mobile with an "Explore the wheel" button.** C. Leave as is.
- **24 / 45 reception status buttons.** A. Build an Open / Break / Closed panel with undo. ⭐ **B. Keep WhatsApp as the one way in (now forgiving, item 37) and add a "last change" line with an undo command.** C. Leave as is.
- **25 Mizan dashboards.** A. One page with a language switch. ⭐ **B. Keep both pages and add a cross-link plus RTL-safe chart labels.** C. Leave as is.
- **41 AI triage card.** A. Structured JSON from Gemini rendered as a card. ⭐ **B. Map the answer to a department with the existing search words and show "Open now" for it.** C. Leave as is.
- **49 screenshots.** A. Replace PNGs with WebP. ⭐ **B. Add WebP copies and an index, keep the PNGs.** C. Leave as is.
- **10 "Console" name, 16 recent doctors, 19 portraits, 21 server send:** small follow-ups once 04 and 07 are settled.

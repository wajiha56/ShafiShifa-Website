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
| 04 | Merge prayer banner and launch banner into one strip | Had | Rechecked: the pre-launch note already sits inside the top 1122 strip (`launchNote` in TopPrayerBanner); the Honeybee banner is inside the directory, not stacked on top |
| 05 | Search first, everyday specialties | Had | ClinicianSearchPanel opens the page |
| 06 | Live status is the strongest thing on a card | Had | ClinicalStatusBadge, honest "call to confirm" |
| 07 | Radial hub on desktop, list on mobile | Had | Rechecked: since PR #18 the "radial hub" file renders one linear department list on every screen; there is no wheel left |
| 08 | Neighbourhood names, not codes | Had | zones.json names in RegionalPresenceNodesSection |
| 09 | One geometric picture, not five | Had | Legacy diagrams are out of the home page; their files are kept on purpose |
| 10 | Warmer pass names, share a pass | **Added** | Visitor text: "VIP Gateway" → "Priority Care Pass", "Clinical Gateways" and "Gateway to Honeybee" reworded. "Gate of Gujranwala" kept (place name). Code names unchanged |
| 11 | Clinical and heritage fonts kept apart | Had | fonts-clinical.css / fonts-heritage.css (Phase 1) |
| 12 | Nastaliq line height, logical CSS | Had | ClinicalZone tokens |
| 13 | Calm dark theme, follows the phone | Had | neon.css, prefers-color-scheme |
| 14 | Heritage wing loads late | Had | Lazy eras and heritage styles (Phase 4) |
| 15 | "What's inside" on care kits | Had | Kit items and "for whom" in ShafiFarmShowcase |
| 16 | 135% text, recent doctors under search | **Added** | "Recent:" chips under the roster search reopen the last 4 doctors viewed on this phone (`src/lib/recentDoctors.ts`, phone only) |
| 17 | Calm offline note, reduced motion | Had | Offline roster banner; reduced-motion rules |
| 18 | AI Studio prototypes out of public/ | Had | Now in docs/aistudio-reference |
| 19 | PMDC proof, portraits when no photo | **Added** | Generic portrait in the doctor sheet only when the clinic gave the doctor's gender; no portrait otherwise (never a guess) |
| 20 | Calculators lead to a doctor | **Added** | BMI out of range → "Talk to a physician about weight" (due date already linked) |
| 21 | Send the pass to WhatsApp | **Added** | "Send to my WhatsApp" opens the patient's own chat with the card. The phone sends it, so no server template, opt-in or stored number is needed |
| 22 | No empty promo box | Had | Promo is shown as text, not an empty field |
| 23 | 10-foot TV text | **Added** | Smallest TV text raised to 1.25vw (24px on 1920px) |
| 24 | One-tap Open / Break / Closed for reception | **Added** (middle way) | WhatsApp stays the one way in (forgiving words, item 37); every reply now says how to undo |
| 25 | One Mizan dashboard with EN / اردو switch | **Added** | Mizan is a self-check, not a KPI dashboard. Both pages now have the language switch at the top, not only the footer; bars were already RTL-safe |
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
| 41 | AI answers shown as a calm specialty card | **Added** | `AiTriageCard` above each AI reply: department from the site's own search words, "Who is open now" link, Rescue 1122 first on red-flag words, "not a diagnosis" |
| 42 | Build on the 29 Nov audit, don't undo it | Had | Nothing from it reverted |
| 43 | 40 departments in 8 care groups | Had | PR #24 |
| 44 | No silent Urdu voice | Had | speech.ts falls back to English and says why |
| 45 | Undo a wrong status, no stale overwrite | **Added** | `UNDO <shift_id>` (also wapas / واپس) restores the state before the last change, within 10 minutes. Undo points are kept in Supabase (`roster_undo_points`, migration 20261205) so UNDO works after a restart or on another instance, with memory as a fallback. Only WhatsApp writes statuses, so there is no web-vs-WhatsApp overwrite |
| 46 | Keyboard and 3-button nav never cover buttons | **Added** | `interactive-widget=resizes-content`; safe-area padding on the triad |
| 47 | Blackletter only for short mastheads | Had | Only the `--mast` masthead uses it |
| 48 | Slow AI never blocks a patient | **Added** | 8 s timeout with safe fallback on every Gemini call. Edge caching N/A: the public roster reads Supabase directly and the only roster GET is the admin list, which must not be cached |
| 49 | Lighter reference screenshots | **Added** | WebP copies beside every PNG (10.7 MB → 1.7 MB) and `docs/time-press/INDEX.md`; PNGs kept |
| 50 | Share with family | Had + **Added** | FamilyTriageShareCard; also the third triad button |

Totals after the follow-up branch: 28 had (04, 07 and 09 were rechecked and are done), 2 had and extended, 20 added, 0 left (50).

## Options chosen for the last items (⭐ = the one built)
- **04 / 07:** nothing to build; both were already done (see the table).
- **24 / 45:** A. Open / Break / Closed panel with undo. ⭐ **B. Keep WhatsApp as the one way in and add UNDO.** C. Leave.
- **25:** A. One page with a language switch. ⭐ **B. Keep both pages, put the switch at the top.** C. Leave.
- **41:** A. Structured JSON from Gemini. ⭐ **B. Department from the site's own search words, plus "who is open now".** C. Leave.
- **49:** A. Replace PNGs with WebP. ⭐ **B. WebP copies and an index, PNGs kept.** C. Leave.
- **21:** A. Server sends the pass with a WhatsApp template (needs Meta approval and opt-in). ⭐ **B. The phone sends it to the patient's own chat.** C. Leave.
- **19:** A. Placeholder for every doctor. ⭐ **B. Only when the gender is known.** C. Leave.

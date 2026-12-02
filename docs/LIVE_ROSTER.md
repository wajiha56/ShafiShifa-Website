# Live Gujranwala roster (شافی شفا)

Who is sitting where in Gujranwala, right now, for every department. Emergency consultant cover is shown first, day and night.

## Pages

| Route | What it shows |
|---|---|
| `/live-gujranwala` | **Departmental view** (default) and **Consultant view** (`?view=consultants`), with an "Emergency consultant on call now" strip at the top. `?specialty=<key>` opens it filtered to one department. |
| `/live-gujranwala/departments` | The 40 departments with their symbols and a live count of consultants on duty / arriving. |
| `/tv` | 16:9 broadcast screen for the cable channel: Emergency + 40 departments, 9 per page, live ticker. |
| `/admin/roster` | Add/edit doctors, clinics, shift timings and the WhatsApp numbers allowed to send updates (needs `ROSTER_ADMIN_SECRET`). |

The sidebar has a **Live doctors now** link. Until the Supabase variables are set, the pages show "Live roster coming soon".

## 24/7 departments

`MANDATORY_24X7_DEPARTMENTS` in `src/roster/specialtyLabels.ts` lists the departments that must be covered every hour: Emergency, General physician, Children, Women & pregnancy, Surgery, Bones & joints, Anaesthesia and Heart. Consultants at different hospitals cover them in turns. The live page shows who covers each one now and who takes over next. Any hour with nobody listed is shown in red. `/admin/roster` lists the gaps for the next 7 days so they can be filled first.

## One department list

`src/data/shafiDepartments.ts` is the single list for the whole site: the 40 chart departments plus Emergency. The live roster, TV, specialist hub, booking, symptom guide and clinician search all use it.

- Old department slugs are kept as `legacySlugs`, so Honeybee certificates that were already issued still match their department.
- The 80 sample clinicians map onto it through `EXTENDED_ID_TO_KEY`.

## Names

Pages show the everyday name first ("Heart", "دل کے امراض") with the medical name underneath ("Cardiology"). Both are in `src/roster/specialtyLabels.ts` (`PLAIN_LABELS`, `SPECIALTY_LABELS`).

## Switch it on

1. Run `supabase/migrations/20261202_live_gujranwala_roster.sql` in the Supabase SQL editor.
2. Set the environment variables (see `.env.example`):
   - browser: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
   - server: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (never a `VITE_` variable), `ROSTER_ADMIN_SECRET` (24+ characters)
   - WhatsApp replies reuse `META_ACCESS_TOKEN` and `META_PHONE_NUMBER_ID`.
3. Open `/admin/roster` and add **clinics → doctors → shifts → WhatsApp numbers**, in that order.

## WhatsApp commands (clinic desk)

Sent to the existing business number. `server.ts` hands roster commands to the roster before the onboarding bot sees them. The existing webhook already checks Meta's signature.

| Command | Example |
|---|---|
| `DELAY <shift_id> +Nm [note]` | `DELAY shift_mt_peds_1900 +30m` |
| `OFF <shift_id> [reason]` | `OFF shift_mt_med_1500 Left early` |
| `RELIEVE <shift_id> <doctor_id>` | `RELIEVE shift_mt_peds_1900 doc_gjw_03` |
| `NIGHT ON/OFF <facility_id> <specialty> [HH:mm-HH:mm]` | `NIGHT ON fac_mt emergency_night 00:00-06:00` |
| `CLEAR <shift_id>` | `CLEAR shift_mt_peds_1900` |

Never put patient names or details in a note.

## Code

- `src/roster/`: engine (`evaluateHourlyRoster.ts`), views, pages, styles (`ssl-*`, `tv-*` classes only)
- `server/roster/`: admin API, Supabase directory cache, WhatsApp hand-off
- `public/specialty-icons/`: 40 department symbols
- `src/__tests__/roster/`: 59 tests (`npm test`)
- CSP: `server.ts` now allows `https://*.supabase.co` in `connect-src`.

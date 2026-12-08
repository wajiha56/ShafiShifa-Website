# Data ownership · Shafi Shifa (شافی شفا)

Shafi Shifa keeps data in two places. Each kind of fact has **one owner**. The other store may hold a
pointer to it, but never a copy that could drift.

| Store | Holds | Written by | Read by the public? |
|---|---|---|---|
| **Firebase Auth + Cloud Firestore** | People and their records: accounts, patients, doctor registration and verification, bookings, referrals, feedback | Signed-in users (limited by `firestore.rules`) and the Express server (Admin SDK) | Only `doctors_public`, `pharmacies_public`, `labs_public`, `nodes`, `inventory`, `handoff_counts`, and `doctors/{id}` once verified |
| **Supabase (Postgres)** | The live roster: where and when each doctor sits, and whether they are there now | The Express server only (service_role key): roster admin panel and WhatsApp desk commands | Roster tables, read-only, through RLS (`supabase/migrations/20261202_*`) |

## Who owns which fact

| Fact | Owner | Where |
|---|---|---|
| Doctor's account, CNIC, documents, payment, registration status | Firestore | `doctors/{id}` (private) and `doctor_private/{id}` |
| "An admin approved this doctor" and the approval date | Firestore | `doctors/{id}.verificationStatus`, mirrored to `doctors_public.verifiedAt` |
| Doctor's public profile card (name, specialty, area) | Firestore | `doctors_public` (mirror written by `POST /api/admin/verify-provider`) |
| A provider's WhatsApp application, the licence check and the decision | Supabase | `hbcs_onboarding_queue` (never public) |
| Signed doctor profile after approval | Honeybee Code Studio | sent over the bridge, comes back as a signed certificate in `honeybee_documents` |
| Public lab or pharmacy that joined on WhatsApp | Firestore | `labs_public/wa-{queue id}`, `pharmacies_public/wa-{queue id}`; removed on reject or account deletion |
| Bookings, consultations, prescriptions, orders | Firestore | `appointments`, `consultations`, `prescriptions`, `orders` |
| Referrals and feedback | Firestore | `referrals`, `feedback` |
| Patients and users | Firestore | `patients`, `users` |
| Name and phone as shown on the roster | Supabase | `roster_doctors.full_name`, `.phone_public` |
| Consultation fee, female doctor flag | Supabase | `roster_doctors.fee_pkr`, `.is_female_doctor` (nullable: empty shows nothing) |
| PMDC number checked by the roster admin | Supabase | `roster_doctors.pmdc_number`, `.pmdc_verified` |
| Clinics, timings, cover rota | Supabase | `roster_facilities`, `roster_shifts`, `roster_night_cover` |
| "Sitting now", delays, relief | Supabase | `roster_overrides` (set by WhatsApp desk commands) |
| Which WhatsApp numbers may update the roster | Supabase | `roster_authorized_senders` (never public) |
| "Was the doctor there?" reports | Supabase | `doorstep_truth_reports`, `community_health_points` (never public) |

The roster owns timings. A new doctor's shifts are still added by hand in roster admin, because a free-text
timing cannot be turned into a shift safely.

## The link between the two

`roster_doctors.firestore_doctor_id` (migration `20261205_roster_firestore_link.sql`) holds the
Firestore `doctors/{id}` document id. `doctors_public` stores the same value as `originalProviderId`.

- It is a **pointer only**. No field is copied from one store to the other.
- It is optional. A roster doctor with no link simply has no verified profile in the summary.
- It is unique: one Firestore doctor maps to at most one roster doctor.
- The roster admin sets it in **Roster admin → Doctor → Firestore doctor ID**.

## Reading both together: `GET /api/v1/doctors/:id/summary`

`:id` may be a roster `doctor_id` or a Firestore doctor id. The server
(`server/directory/doctorSummary.ts`) joins:

1. **Supabase**: the roster doctor, their active shifts and those clinics.
2. **Firestore**: `doctors_public` where `originalProviderId = firestore_doctor_id`. It uses this only for
   the approval date and a real PMDC number. It never reads the private `doctors/{id}` record.

Rules the summary follows (PROMPT 0, rule 5):

- A missing value comes back as `null` or an empty list. Nothing is filled in.
- PMDC: the roster's admin-checked number wins. Otherwise a real number from the approved profile is used.
  Otherwise `verified: false`.
- A profile marked `isDemo`, or with no `verifiedAt`, is ignored.
- If Firestore cannot be reached, the roster facts are still returned, with no verified profile.
- Answers: `400` bad id, `404` not on the roster, `503` roster not switched on (no Supabase env), `200` otherwise.
  Cached for 60 seconds.

## Invented provider values (found during Prompt 1, now fixed)

The admin approval (`server/admin/mountAdmin.ts`) and `GET /api/public/provider/:id`
(`server/directory/mountDirectory.ts`) used to fill missing values with invented ones: `licenseNumber: 'PMDC-VERIFIED'`
or `'N/A'`, `feeRange: 'PKR 1000 - 2000'`, `weeklySchedule: 'Mon - Sat: 9 AM - 2 PM'`, `gender: 'other'`, default
coordinates, zone and languages. That broke PROMPT 0 rule 5.

Now every public profile field goes through `server/directory/publicProviderFields.ts`: a real value or `null`.
Records already stored with those strings are read back as "not provided", using one shared list
(`LEGACY_PLACEHOLDERS`) that the doctor summary also uses. `src/__tests__/publicProviderFields.test.ts` fails if
any server file writes those values again.

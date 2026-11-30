# ShafiShifa: Gujranwala Medical Gazette

**Powered by Honeybee Code Studio**

ShafiShifa is a healthcare directory and coordination website for Gujranwala Division. It is a single page styled like a vintage medical newspaper, backed by an Express server and Firebase.

## What the site does today

- **Gateway and 9 Pillars of Health** hero, with Urdu and English text (`GatewayTicket`).
- **Verified doctors directory** across 40 clinical departments, with priority appointment booking (`TopVerifiedSpecialistsRadialHub`, `DoctorBookingModal`).
- **Doctor feedback and problem reports.** Patients can mark a doctor as helpful and report a problem with a listing. A helpfulness score is shown only after 10 responses (`ProviderFeedbackPanel`).
- **ShafiPharm Express** subsidised pharmacy cart, prescription upload and order dispatch (`SparkPremiumGatewayConsole`, `PharmacyDispatchModal`).
- **Allied health, 5-stage hospital flow and AI Matchmaker chat** (Gemini chat, signed-in users only).
- **36 city nodes map** of Gujranwala (`RegionalPresenceNodesSection`).
- **Civilian Health Pass and PMDC Doctor Pass** registration, including the `SHAFI50` promo code.
- **My Health dashboard** with the family health wallet and the user's own referrals and problem reports (`MyHealthDashboardModal`, `MyActivityLists`).
- **Legal pages** (medical disclaimer, privacy, terms, contact) and an account deletion request form.

### Switched off or not built yet

- **AI symptom triage** (`/api/gemini/symptom-diagnostic`) is deliberately disabled on the server.
- **Prescription photo reading** (`/api/prescriptions/extract`) and the **welcome patient notification** return "Not implemented".
- **Referral creation** has a server endpoint, but there is no clinician screen for it yet. Patients can only see their referrals.

## Tech stack

- **Frontend:** React, TypeScript, Tailwind CSS, Vite (with a PWA service worker)
- **Backend:** Express (`server.ts`) with Firebase Admin, Helmet and rate limiting
- **Data and auth:** Firebase Auth (Google sign-in), Cloud Firestore, optional App Check
- **Integrations:** Gemini (`server/geminiService.ts`), WhatsApp via the Meta API (`server/whatsappOnboardingBot.ts`)

## Folder layout

| Path | What's there |
| --- | --- |
| `src/App.tsx` | Page shell, simple path-based routing for the legal pages, modal state |
| `src/components/` | Page sections and modals |
| `src/data/` | Departments, doctors, pharmacy catalogue, city zones |
| `src/lib/` | Firebase client and the signed-in API helper (`api.ts`) |
| `src/shared/` | Code shared by client and server (doctor public and private field split) |
| `src/__tests__/` | Vitest tests |
| `server/` | Server helpers: doctor verification, Gemini, WhatsApp, rewards, backups, sitemap |
| `firestore.rules` | Firestore security rules |
| `nginx.conf` | Nginx config for serving the built site |

## Getting started

```bash
npm install
cp .env.example .env    # then fill in the Firebase, Gemini and Meta values
npm run dev             # starts server.ts with Vite in development mode
```

## Checks

```bash
npm run lint    # type check (tsc --noEmit)
npm test        # Vitest tests
npm run build   # builds the site and bundles the server into dist/server.cjs
npm start       # runs the production build
```

## Further guides

- [STAGING_SETUP_GUIDE.md](STAGING_SETUP_GUIDE.md)
- [BACKUP_AND_RESTORE_GUIDE.md](BACKUP_AND_RESTORE_GUIDE.md)
- [SHAFI_SHIFA_SYSTEM_ARCHITECTURE_REPORT.md](SHAFI_SHIFA_SYSTEM_ARCHITECTURE_REPORT.md)

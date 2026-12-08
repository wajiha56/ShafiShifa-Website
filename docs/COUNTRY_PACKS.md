# Country Packs — Shafi Shifa (شافی شفا)

## Deployment & Isolation Rules

1. **One deployment serves one country with its own database.** Never share a single production database or tenant pool across different countries. Each country deployment runs with its own database instance, environment configuration, and `COUNTRY_PACK` passed in by the server.
2. **A new country runs its own migration and never loosens the Pakistani phone check.** Adding a country requires its own database migration and country pack definition. Pakistan (`PK`) phone normalization and validation rules must never be weakened or altered to accommodate another country's numbering format.
3. **A local lawyer must check it first.** Before enabling any feature flag on a non-`PK` country pack, a qualified local legal reviewer must complete legal review and record both `legalReviewedAt` and `legalReviewer`. Without both fields populated, features on non-`PK` packs remain off (`isFeatureOn` returns `false`).

## Steps to Add a Country

1. **Legal sign-off first:** Have a local lawyer review local healthcare directory, licensing, advertising, messaging, and data-protection rules for the target country. Do not enable features until legal review is complete.
2. **Create a new pack file:** Add `src/shared/country/<CODE>.ts` implementing `CountryPack` with dial code, mobile regex, emergency number and labels (`en` and `local` in local script), timezone, currency, supported languages and text direction (`ltr` or `rtl`), official registers, feature flags, and `legalReviewedAt` / `legalReviewer`.
3. **Provision isolated database and migration:** Provision a separate database for the new country deployment and run a dedicated migration for that country rather than altering shared `PK` migration assumptions.
4. **Configure server environment:** Pass `COUNTRY_PACK=<CODE>` from the server layer into `getCountryPack(...)`. Keep `src/shared/country/*` free of `process.env` and Node-only imports.
5. **Add unit tests:** Add tests covering phone normalization, emergency text formatting, and feature gating before and after legal sign-off.

## What already uses the pack

- Phone normalising for Pakistan (`normalizePakistanPhone` lives in `PK.ts`).
- WhatsApp provider sign-up and the patient menu: off when the pack's feature is off.

## Still written for Pakistan only

A new country needs each of these changed first: the 1122 texts across the site and WhatsApp replies, the `+05:00` times in the
roster, check-in and licence dates, the `^92` checks in code and SQL, `CATEGORY_REGISTER` in `queueAdmin.ts`, and the 36 areas.

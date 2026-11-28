# Nightly Directory JSON Backup & Restore Guide

This guide details the automated nightly backup and manual restoration procedures for the ShafiShifa Public Healthcare Directory and operational collections.

---

## 1. Automated Nightly Scheduled Backup

A free, non-blocking scheduled task runs nightly at **00:00 UTC** on the server to export all public healthcare provider directories and operational telemetry into local JSON snapshots.

### Collections Backed Up:
* `doctors_public` — Live public doctor profiles
* `pharmacies_public` — Live public pharmacies
* `labs_public` — Live public diagnostic labs
* `doctors` — Private master doctor applications
* `referrals` — Medical referral ladder metadata
* `reports` — Patient problem reports
* `feedback` — Consultation helpfulness votes
* `handoff_counts` — WhatsApp handoff click aggregates

Backups are saved to `./backups/public_directory_backup_YYYY-MM-DD_<timestamp>.json`.

---

## 2. Triggering a Backup Manually

### Option A: Via Command Line (CLI)
Run the automated backup script directly in your terminal:
```bash
npx tsx server/scripts/backupPublicDirectory.ts
```

### Option B: Via Server Endpoint
Super Admins can trigger an instant backup by making a `POST` request to the server endpoint:
```http
POST /api/admin/backup-now
Content-Type: application/json

{
  "adminEmail": "admin@shafishifa.com"
}
```

---

## 3. How to Restore from a Backup File

If data needs to be restored due to accidental deletion or disaster recovery:

1. Locate the backup file in the `./backups/` directory (e.g., `backups/public_directory_backup_2026-09-28_1727545600000.json`).
2. Run the restoration script using Node/TSX:
```bash
npx tsx server/scripts/restorePublicDirectory.ts backups/public_directory_backup_2026-09-28_1727545600000.json
```

3. The script will perform atomic Firestore write batches, restoring or merging all records without loss of data.

---

## 4. Zero Personal Data Guarantee

All backup files contain only verified provider directory credentials, Union Council locations, and operational counters. No raw clinical notes, CNICs, or patient credentials are ever saved in the public directory backups.

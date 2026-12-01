# honeybee/ (Honeybee Lock documents)

This folder is controlled by **Honeybee Code Studio**. ShafiShifa reads it and never writes it.

| File | Who writes it | Effect |
|---|---|---|
| `honeybee-public-key.pem` | Honeybee (once) | Lets ShafiShifa check Honeybee signatures. Public: safe to commit. |
| `launch-manifest.json` | Honeybee (signed) | Launch mode `locked` / `soft-launch` / `live` and feature switches. |
| `certificates/<profileId>.json` | Honeybee (signed) | One credentialed doctor profile. It "lands" in the roster automatically. |

No key, no manifest, an edited file, or an expired file means the site stays **LOCKED**: sample doctors only, no booking.
The private key never comes to this repository. Specification: `tools/honeybee-lock/SPEC.md`.

# Shafi Shifa FHIR R4 Provider Directory

This is a directory, not a patient record exchange.

## Overview

The `/fhir/r4` endpoint exposes a read-only FHIR R4 provider directory for **Shafi Shifa** (`shafishifa.com`). It publishes public directory entries for doctors, clinical shifts, healthcare facilities, diagnostic laboratories, pharmacies, and clinical departments.

- **Method:** `GET` only (`405 Method Not Allowed` with `OperationOutcome` for other methods).
- **Content-Type:** `application/fhir+json`.
- **Feature Flag:** `FHIR_DIRECTORY_ENABLED=true`; otherwise it returns `404` across all `/fhir/r4` paths when disabled.
- **Caching:** Source data is cached for 5 minutes.
- **Privacy & Scope:** No patient records, no phone numbers, no demo records (`isDemo === true`), and no licence number that an admin has not checked.

## Covered Resources

| Resource | Endpoint | Search Parameters |
| :--- | :--- | :--- |
| `CapabilityStatement` | `GET /fhir/r4/metadata` | — |
| `Practitioner` | `GET /fhir/r4/Practitioner` and `/{id}` | `name`, `_count` |
| `PractitionerRole` | `GET /fhir/r4/PractitionerRole` and `/{id}` | `specialty`, `organization`, `_count` |
| `Organization` | `GET /fhir/r4/Organization` and `/{id}` | `name`, `_count` |
| `Location` | `GET /fhir/r4/Location` and `/{id}` | `name`, `_count` |
| `HealthcareService` | `GET /fhir/r4/HealthcareService` and `/{id}` | `name`, `organization`, `_count` |
| `CodeSystem` | `GET /fhir/r4/CodeSystem` and `/{id}` | `name`, `_count` |

- `_count` accepts integers from `1` to `50` (default `20`).
- More results: follow the `next` link in the Bundle.
- Unknown query parameters are ignored and excluded from the `Bundle` `self` link.
- Error responses return a FHIR `OperationOutcome`.

## Three example calls

```bash
curl https://shafishifa.com/fhir/r4/metadata
curl "https://shafishifa.com/fhir/r4/Practitioner?name=Tariq&_count=10"
curl "https://shafishifa.com/fhir/r4/PractitionerRole?specialty=cardiology"
```

## Check the output with the official HL7 validator

Download `validator_cli.jar` from the HL7 FHIR core releases page, then:

```bash
curl "https://shafishifa.com/fhir/r4/Practitioner" -o practitioners.json
java -jar validator_cli.jar practitioners.json -version 4.0.1
```

# ShafiShifa Staging Environment & Dual Firebase Setup Guide

This guide outlines how to configure a second Firebase project for staging, enabling isolated testing before promoting changes to the live production deployment.

---

## 1. Firebase Dual Project Architecture

| Environment | Purpose | Firestore Database |
| :--- | :--- | :--- |
| **Production** | Live patient & doctor directory | `ai-studio-shafishifa-prod` |
| **Staging** | QA, testing, new feature verification | `shafishifa-staging-project` |

---

## 2. Step 1: Create a Second Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add Project** and name it `shafishifa-staging`.
3. Enable **Cloud Firestore** in test/staging mode.
4. Copy the staging configuration parameters (`apiKey`, `authDomain`, `projectId`, `appId`).

---

## 3. Step 2: Environment Configuration Files

Maintain separate `.env` files for staging and production:

### Staging Configuration (`.env.staging`)
```env
NODE_ENV=development
APP_URL=https://staging.shafishifa.com
WHATSAPP_BOT_ENABLED=true

# Staging Firebase Credentials
VITE_FIREBASE_API_KEY=AIzaSyStagingApiKey...
VITE_FIREBASE_AUTH_DOMAIN=shafishifa-staging.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=shafishifa-staging
VITE_FIREBASE_STORAGE_BUCKET=shafishifa-staging.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:stagingappid

# Meta WhatsApp Test Sandbox
META_ACCESS_TOKEN=EAAG...StagingTestToken
META_PHONE_NUMBER_ID=1001234567890
META_APP_SECRET=staging_app_secret_hash
META_VERIFY_TOKEN=shafishifa_staging_verify_token
```

### Production Configuration (`.env.production`)
```env
NODE_ENV=production
APP_URL=https://shafishifa.com
WHATSAPP_BOT_ENABLED=true

# Production Firebase Credentials
VITE_FIREBASE_API_KEY=AIzaSyProductionApiKey...
VITE_FIREBASE_AUTH_DOMAIN=shafishifa-prod.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=shafishifa-prod
```

---

## 4. Step 3: Deploying to Staging vs Production

* **Run Staging Server Locally**:
  ```bash
  NODE_ENV=staging npm run dev
  ```
* **Build Staging Bundle**:
  ```bash
  npm run build -- --mode staging
  ```
* **Deploy Security Rules to Staging**:
  ```bash
  firebase deploy --only firestore:rules --project shafishifa-staging
  ```

---

## 5. Verification Checklist

Before promoting staging builds to live production:
- [ ] Run `npm run lint` and `npm run build` with 0 errors.
- [ ] Verify test doctor applications land in `shafishifa-staging` database.
- [ ] Test Meta WhatsApp webhook endpoint using test phone numbers.
- [ ] Verify zero personal data leaks in public API routes.

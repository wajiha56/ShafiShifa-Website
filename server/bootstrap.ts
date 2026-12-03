import { initializeApp as initAdminApp, getApps as getAdminApps } from 'firebase-admin/app';
import firebaseConfig from '../firebase-applet-config.json' with { type: 'json' };
import { firestoreDb } from './firestoreAdmin.ts';
import { ensureDefaultPromoCode } from '../src/routes/promo.js';

/** Firebase Admin init and the default promo code seed. Runs once at start-up. */
export function bootstrapServices() {
  try {
    const existingAdminApps = getAdminApps();
    if (Array.isArray(existingAdminApps) && existingAdminApps.length === 0) {
      initAdminApp({ projectId: firebaseConfig.projectId });
    }
  } catch (err) {
    console.warn('Firebase Admin SDK init warning:', err);
  }

  // Seed default 'SHAFI50' promo code in Firestore if not already present
  ensureDefaultPromoCode(firestoreDb).catch((err) => {
    console.error('[Server Startup PromoCode Seed Error]:', err);
  });
}

// Default secure admin email configuration fallback from environment
export const DEFAULT_ADMIN_EMAIL = process.env.ADMIN_EMAIL || process.env.DEFAULT_ADMIN_EMAIL || 'system-admin';

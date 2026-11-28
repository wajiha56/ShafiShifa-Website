import express from 'express';
import { firestoreDb, FieldValue } from '../../server/firestoreAdmin.ts';

const router = express.Router();

const DEFAULT_PROMO_CODE = 'SHAFI50';
const ORIGINAL_FEE = 5000;

export async function ensureDefaultPromoCode(db: typeof firestoreDb): Promise<void> {
  try {
    const ref = db.collection('promo_codes').doc(DEFAULT_PROMO_CODE);
    const snap = await ref.get();
    if (!snap.exists) {
      await ref.set({
        code: DEFAULT_PROMO_CODE,
        discountPercent: 50,
        active: true,
        usageCount: 0,
        maxUses: 1000,
        description: '50% Launch Subsidy for PMDC Doctors in Gujranwala Division',
        createdAt: new Date().toISOString(),
      });
    }
  } catch (err) {
    console.warn('[Promo] Unable to seed default promo code in Firestore:', (err as any)?.message || err);
  }
}

export async function applyAndIncrementPromoCode(
  db: typeof firestoreDb,
  codeInput: string
): Promise<{
  success: boolean;
  code?: string;
  discountPercent?: number;
  discountedFee?: number;
  message?: string;
}> {
  const code = String(codeInput || '').trim().toUpperCase();
  if (!code) {
    return { success: false, message: 'Promo code is empty.' };
  }

  try {
    const ref = db.collection('promo_codes').doc(code);
    const snap = await ref.get();
    if (snap.exists) {
      const data = snap.data() || {};
      if (data.active === false) {
        return { success: false, message: 'Promo code is inactive.' };
      }
      const discountPercent = Number(data.discountPercent) || 50;
      const discountedFee = Math.round(ORIGINAL_FEE * (1 - discountPercent / 100));
      await ref.set({ usageCount: FieldValue.increment(1) }, { merge: true });
      return { success: true, code, discountPercent, discountedFee };
    }
  } catch (err) {
    console.warn('[Promo] Firestore promo lookup fallback:', (err as any)?.message || err);
  }

  if (code === DEFAULT_PROMO_CODE) {
    return {
      success: true,
      code: DEFAULT_PROMO_CODE,
      discountPercent: 50,
      discountedFee: 2500,
    };
  }

  return { success: false, message: 'Invalid or expired promo code.' };
}

router.post(['/api/promo/validate', '/validate'], async (req, res) => {
  const { code, promoCode } = req.body || {};
  const normalized = String(code || promoCode || '').trim().toUpperCase();
  if (!normalized) {
    return res.status(400).json({ success: false, valid: false, error: 'Promo code is required.' });
  }

  try {
    const ref = firestoreDb.collection('promo_codes').doc(normalized);
    const snap = await ref.get();
    if (snap.exists) {
      const data = snap.data() || {};
      if (data.active !== false) {
        const discountPercent = Number(data.discountPercent) || 50;
        const discountedFee = Math.round(ORIGINAL_FEE * (1 - discountPercent / 100));
        return res.json({
          success: true,
          valid: true,
          code: normalized,
          discountPercent,
          originalFee: ORIGINAL_FEE,
          discountedFee,
          message: `${discountPercent}% discount applied!`,
        });
      }
    }
  } catch {
    // Fallback below for default launch promo code when Firestore IAM is unavailable
  }

  if (normalized === DEFAULT_PROMO_CODE) {
    return res.json({
      success: true,
      valid: true,
      code: DEFAULT_PROMO_CODE,
      discountPercent: 50,
      originalFee: ORIGINAL_FEE,
      discountedFee: 2500,
      message: '50% launch subsidy applied (Rs. 2,500)!',
    });
  }

  return res.status(404).json({
    success: false,
    valid: false,
    error: 'Invalid or expired promo code.',
  });
});

export default router;

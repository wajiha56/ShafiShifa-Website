import type { Express, RequestHandler } from 'express';
import { firestoreDb, FieldValue } from './firestoreAdmin.ts';

export function registerRewardRoutes(app: Express, requireFirebaseAuth: RequestHandler) {
  app.get('/api/rewards/wallet', requireFirebaseAuth, async (req: any, res) => {
    try {
      const uid = req.user.uid;
      const docRef = firestoreDb.collection('coin_wallets').doc(uid);
      const snap = await docRef.get();
      if (!snap.exists) {
        return res.json({ success: true, balance: 0, lifetimeEarned: 0 });
      }
      const data = snap.data() || {};
      return res.json({
        success: true,
        balance: Number(data.balance) || 0,
        lifetimeEarned: Number(data.lifetimeEarned) || 0,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to load coin wallet.' });
    }
  });

  app.post('/api/rewards/earn', requireFirebaseAuth, async (req: any, res) => {
    try {
      const uid = req.user.uid;
      const amount = Math.min(Math.max(Number(req.body?.amount) || 10, 1), 100);
      const docRef = firestoreDb.collection('coin_wallets').doc(uid);
      await docRef.set(
        {
          userId: uid,
          balance: FieldValue.increment(amount),
          lifetimeEarned: FieldValue.increment(amount),
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      return res.json({ success: true, credited: amount });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to credit coins.' });
    }
  });
}

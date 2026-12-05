import type { Express, RequestHandler } from 'express';
import { firestoreDb, FieldValue } from './firestoreAdmin.ts';

const REWARD_EVENTS: Record<string, number> = {
  daily_checkin: 10,
  profile_completed: 25,
  feedback_submitted: 10,
  appointment_completed: 20,
};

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
      const rawEvent = typeof req.body?.eventType === 'string' ? req.body.eventType.trim() : '';
      const creditAmount = REWARD_EVENTS[rawEvent];
      if (!creditAmount) {
        return res.status(400).json({
          success: false,
          error: `Invalid reward eventType. Allowed events: ${Object.keys(REWARD_EVENTS).join(', ')}.`,
        });
      }

      // Deterministic idempotency key prevents replay/loop minting
      const today = new Date().toISOString().slice(0, 10);
      const rawRefId = typeof req.body?.referenceId === 'string'
        ? req.body.referenceId.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)
        : '';
      const ledgerId = rawEvent === 'daily_checkin'
        ? `${uid}_daily_checkin_${today}`
        : rawEvent === 'profile_completed'
          ? `${uid}_profile_completed`
          : `${uid}_${rawEvent}_${rawRefId || today}`;

      const ledgerRef = firestoreDb.collection('reward_ledger').doc(ledgerId);
      const walletRef = firestoreDb.collection('coin_wallets').doc(uid);

      const alreadyClaimed = await firestoreDb.runTransaction(async (tx) => {
        const existing = await tx.get(ledgerRef);
        if (existing.exists) {
          return true;
        }
        const nowIso = new Date().toISOString();
        tx.create(ledgerRef, {
          userId: uid,
          eventType: rawEvent,
          amount: creditAmount,
          referenceId: rawRefId || null,
          createdAt: nowIso,
        });
        tx.set(
          walletRef,
          {
            userId: uid,
            balance: FieldValue.increment(creditAmount),
            lifetimeEarned: FieldValue.increment(creditAmount),
            updatedAt: nowIso,
          },
          { merge: true }
        );
        return false;
      });

      if (alreadyClaimed) {
        return res.status(409).json({
          success: false,
          alreadyClaimed: true,
          error: 'Reward for this action has already been claimed.',
        });
      }

      return res.json({ success: true, credited: creditAmount, eventType: rawEvent });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to credit coins.' });
    }
  });
}

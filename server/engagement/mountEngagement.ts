import type { Express } from 'express';
import { firestoreDb, FieldValue } from '../firestoreAdmin.ts';
import { registerRewardRoutes } from '../rewards.ts';
import type { ServerContext } from '../serverContext.ts';

/**
 * Health Coins (server/rewards.ts), referrals, hand-offs, reports and feedback.
 */
export function mountEngagement(app: Express, ctx: ServerContext) {
  const { requireFirebaseAuth, requireAdmin, DEFAULT_ADMIN_EMAIL } = ctx;
  // API: Health Coins (server-authoritative wallet; see server/rewards.ts)
  registerRewardRoutes(app, requireFirebaseAuth);

  // API: Referral Ladder - Create Referral (Protected with requireFirebaseAuth)
  app.post('/api/referrals/create', requireFirebaseAuth, async (req: any, res) => {
    try {
      const userId = req.user.uid;
      const { fromProviderId, zoneId, urgency = 'routine', category = 'Specialist Consult', destination = 'uc_node' } = req.body || {};

      if (!fromProviderId || !zoneId) {
        return res.status(400).json({ success: false, error: 'fromProviderId and zoneId are required for referral metadata.' });
      }

      const timestamp = new Date().toISOString();

      const docRef = await firestoreDb.collection('referrals').add({
        userId,
        fromProviderId: String(fromProviderId).trim().slice(0, 100),
        zoneId: String(zoneId).trim().slice(0, 100),
        urgency: urgency === 'urgent' ? 'urgent' : 'routine',
        category: String(category).trim().slice(0, 100),
        destination: destination === 'city_hub' ? 'city_hub' : 'uc_node',
        status: 'sent',
        createdAt: timestamp,
        updatedAt: timestamp,
      });

      res.json({
        success: true,
        referralId: docRef.id,
        message: 'Referral metadata stored successfully (zero clinical text saved in DB).',
      });
    } catch (err: any) {
      console.error('Error creating referral metadata:', err);
      res.status(500).json({ success: false, error: err?.message || 'Failed to create referral.' });
    }
  });

  // API: Referral Ladder - List Referrals (Indexed & Bounded: Admin or Caller-Scoped)
  app.get('/api/referrals/list', requireFirebaseAuth, async (req: any, res) => {
    try {
      const { fromProviderId, zoneId, urgency, status } = req.query || {};
      const rawLimit = Number(req.query?.limit);
      const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 200) : 100;

      const isAdminUser = Boolean(
        req.user.admin === true ||
        req.user.role === 'admin' ||
        req.user.role === 'super_admin'
      );

      let referrals: any[] = [];
      if (isAdminUser) {
        const snap = await firestoreDb
          .collection('referrals')
          .orderBy('createdAt', 'desc')
          .limit(limit)
          .get();
        referrals = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      } else {
        const [byUserSnap, byProviderSnap] = await Promise.all([
          firestoreDb.collection('referrals').where('userId', '==', req.user.uid).limit(limit).get(),
          firestoreDb.collection('referrals').where('fromProviderId', '==', req.user.uid).limit(limit).get(),
        ]);
        const merged = new Map<string, any>();
        for (const d of byUserSnap.docs) merged.set(d.id, { id: d.id, ...d.data() });
        for (const d of byProviderSnap.docs) merged.set(d.id, { id: d.id, ...d.data() });
        referrals = Array.from(merged.values());
      }

      if (fromProviderId) {
        referrals = referrals.filter((r: any) => r.fromProviderId === String(fromProviderId));
      }
      if (zoneId) {
        referrals = referrals.filter((r: any) => r.zoneId === String(zoneId));
      }
      if (urgency) {
        referrals = referrals.filter((r: any) => r.urgency === String(urgency));
      }
      if (status) {
        referrals = referrals.filter((r: any) => r.status === String(status));
      }

      referrals.sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

      res.json({ success: true, referrals: referrals.slice(0, limit) });
    } catch (err: any) {
      console.error('Error listing referrals:', err);
      res.status(500).json({ success: false, error: err?.message || 'Failed to list referrals.' });
    }
  });

  // API: Referral Ladder - Update Referral Status (Actor derived strictly from verified admin token)
  app.post('/api/referrals/update-status', requireAdmin, async (req: any, res) => {
    try {
      const { referralId, status } = req.body || {};
      const adminEmail = req.user?.email || req.user?.uid || DEFAULT_ADMIN_EMAIL;

      if (!referralId || !status) {
        return res.status(400).json({ success: false, error: 'referralId and status are required.' });
      }

      const validStatuses = ['sent', 'accepted', 'seen', 'closed'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ success: false, error: 'Invalid status. Must be sent, accepted, seen, or closed.' });
      }

      const refDocRef = firestoreDb.collection('referrals').doc(referralId);
      const refSnap = await refDocRef.get();

      if (!refSnap.exists) {
        return res.status(404).json({ success: false, error: 'Referral record not found.' });
      }

      const timestamp = new Date().toISOString();
      const batch = firestoreDb.batch();

      batch.update(refDocRef, {
        status,
        updatedAt: timestamp,
      });

      // Audit Log
      const auditRef = firestoreDb.collection('audit_logs').doc();
      batch.set(auditRef, {
        action: `Updated Referral Status: #${referralId.slice(0, 8)}`,
        performed_by: adminEmail,
        details: `Referral status updated to '${status}' by hub admin.`,
        timestamp,
        targetId: referralId,
        targetType: 'referral',
      });

      await batch.commit();

      res.json({
        success: true,
        message: `Referral status updated to '${status}' successfully.`,
        status,
        updatedAt: timestamp,
      });
    } catch (err: any) {
      console.error('Error updating referral status:', err);
      res.status(500).json({ success: false, error: err?.message || 'Failed to update referral status.' });
    }
  });

  // API: Handoff Count (Protected with requireFirebaseAuth)
  app.post('/api/handoff/count', requireFirebaseAuth, async (req: any, res) => {
    try {
      const userId = req.user.uid;
      const { zoneId = 'gw-uc-node-1', providerId } = req.body || {};
      const dateStr = new Date().toISOString().slice(0, 10);
      const sessionHash = Buffer.from(`${userId}_${dateStr}_${zoneId}`).toString('base64').slice(0, 24);

      const snap = await firestoreDb.collection('handoff_counts')
        .where('date', '==', dateStr)
        .where('zoneId', '==', zoneId)
        .where('sessionHash', '==', sessionHash)
        .get();

      if (snap.empty) {
        await firestoreDb.collection('handoff_counts').add({
          userId,
          zoneId: String(zoneId).slice(0, 100),
          date: dateStr,
          sessionHash,
          providerId: providerId ? String(providerId).slice(0, 100) : null,
          createdAt: FieldValue.serverTimestamp(),
        });
        return res.json({ success: true, counted: true, message: 'Handoff tap counted for zone today.' });
      }

      res.json({ success: true, counted: false, message: 'Session already counted for zone today.' });
    } catch (err: any) {
      console.error('Error in /api/handoff/count:', err);
      res.status(500).json({ success: false, counted: false, error: err?.message || 'Failed to record handoff count.' });
    }
  });

  // API: Patient Problem Reports - Create Report (Protected with requireFirebaseAuth)
  app.post('/api/reports/create', requireFirebaseAuth, async (req: any, res) => {
    try {
      const userId = req.user.uid;
      const { providerId, providerName, reason, detailsText } = req.body || {};
      if (!providerId || !reason) {
        return res.status(400).json({ success: false, error: 'Provider ID and reason are required.' });
      }

      const timestamp = new Date().toISOString();
      const docRef = await firestoreDb.collection('reports').add({
        userId,
        providerId: String(providerId).trim().slice(0, 100),
        providerName: String(providerName || 'Provider').trim().slice(0, 150),
        reason: String(reason).trim().slice(0, 150),
        detailsText: detailsText ? String(detailsText).slice(0, 500) : '',
        status: 'pending',
        createdAt: timestamp,
      });

      res.json({
        success: true,
        reportId: docRef.id,
        message: 'Problem report submitted successfully for admin review.',
      });
    } catch (err: any) {
      console.error('Error in /api/reports/create:', err);
      res.status(500).json({ success: false, error: err?.message || 'Failed to submit report.' });
    }
  });

  // API: Patient Problem Reports - List Reports (Indexed & Bounded: Admin or Caller-Scoped)
  app.get('/api/reports/list', requireFirebaseAuth, async (req: any, res) => {
    try {
      const rawLimit = Number(req.query?.limit);
      const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 200) : 100;
      const isAdminUser = Boolean(
        req.user.admin === true ||
        req.user.role === 'admin' ||
        req.user.role === 'super_admin'
      );

      const snap = isAdminUser
        ? await firestoreDb.collection('reports').orderBy('createdAt', 'desc').limit(limit).get()
        : await firestoreDb.collection('reports').where('userId', '==', req.user.uid).limit(limit).get();

      const reports = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      reports.sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      res.json({ success: true, reports });
    } catch (err: any) {
      console.error('Error listing reports:', err);
      res.status(500).json({ success: false, error: err?.message || 'Error fetching reports.' });
    }
  });

  // API: Patient Problem Reports - Update Report Status
  app.post('/api/reports/update-status', requireAdmin, async (req, res) => {
    try {
      const { reportId, status } = req.body || {};
      if (!reportId || !status) {
        return res.status(400).json({ success: false, error: 'reportId and status are required.' });
      }

      const reportRef = firestoreDb.collection('reports').doc(reportId);
      await reportRef.update({
        status,
        updatedAt: new Date().toISOString(),
      });

      res.json({ success: true, message: `Report status updated to ${status}.` });
    } catch (err: any) {
      console.error('Error updating report status:', err);
      res.status(500).json({ success: false, error: err?.message || 'Failed to update report status.' });
    }
  });

  // API: Consultation Feedback - Submit Feedback (Protected with requireFirebaseAuth)
  app.post('/api/feedback/submit', requireFirebaseAuth, async (req: any, res) => {
    try {
      const userId = req.user.uid;
      const { providerId, zoneId = 'gw-uc-node-1', helpful } = req.body || {};
      if (!providerId || helpful === undefined) {
        return res.status(400).json({ success: false, error: 'providerId and helpful boolean are required.' });
      }

      const dateStr = new Date().toISOString().slice(0, 10);
      await firestoreDb.collection('feedback').add({
        userId,
        providerId: String(providerId).trim().slice(0, 100),
        zoneId: String(zoneId).trim().slice(0, 100),
        helpful: Boolean(helpful),
        dateStr,
        createdAt: FieldValue.serverTimestamp(),
      });

      res.json({ success: true, message: 'Feedback recorded successfully.' });
    } catch (err: any) {
      console.error('Error in /api/feedback/submit:', err);
      res.status(500).json({ success: false, error: err?.message || 'Failed to record feedback.' });
    }
  });

  // API: Consultation Feedback - Summary Stats
  app.get('/api/feedback/summary/:providerId', async (req, res) => {
    try {
      const { providerId } = req.params;
      if (!providerId) {
        return res.status(400).json({ success: false, error: 'Provider ID is required.' });
      }

      const snap = await firestoreDb.collection('feedback').where('providerId', '==', String(providerId)).get();
      const total = snap.docs.length;

      if (total < 10) {
        return res.json({
          success: true,
          display: false,
          total,
          message: 'Fewer than 10 responses collected. Score withheld.',
        });
      }

      const helpfulCount = snap.docs.filter((d) => d.data().helpful === true).length;
      const percentage = Math.round((helpfulCount / total) * 100);

      res.json({
        success: true,
        display: true,
        total,
        helpfulCount,
        percentage,
      });
    } catch (err: any) {
      console.error('Error fetching feedback summary:', err);
      res.status(500).json({ success: false, error: err?.message || 'Error calculating feedback.' });
    }
  });
}

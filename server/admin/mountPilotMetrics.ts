import type { Express } from 'express';
import { firestoreDb } from '../firestoreAdmin.ts';
import zonesData from '../../src/data/zones.json' with { type: 'json' };
import type { ServerContext } from '../serverContext.ts';

/**
 * Anonymous session pings and the admin pilot metrics.
 */
export function mountPilotMetrics(app: Express, ctx: ServerContext) {
  const { apiLimiter, requireAdmin } = ctx;
  // API: Analytics Anonymous Session Ping (Rate-Limited)
  app.post('/api/analytics/session-ping', apiLimiter, async (req, res) => {
    try {
      const { isReturning = false } = req.body || {};
      const dateStr = new Date().toISOString().slice(0, 10);
      
      await firestoreDb.collection('session_stats').add({
        isReturning: Boolean(isReturning),
        dateStr,
        createdAt: new Date().toISOString(),
      });
      res.json({ success: true });
    } catch (err: any) {
      console.warn('Analytics session-ping non-fatal warning:', err?.message || err);
      res.json({ success: false, warning: err?.message || 'Handled' });
    }
  });

  // Short in-memory cache to avoid hammering Firestore on repeated admin refreshes
  let metricsCache: { expiresAt: number; payload: Record<string, any> } | null = null;
  const METRICS_CACHE_TTL_MS = 30 * 1000;
  const MAX_SCAN_DOCS = 2000;

  // API: Pilot Operational Telemetry & Metrics
  app.get('/api/admin/pilot-metrics', requireAdmin, async (req, res) => {
    try {
      if (metricsCache && Date.now() < metricsCache.expiresAt && req.query?.refresh !== 'true') {
        return res.json(metricsCache.payload);
      }

      const now = new Date();
      const fifteenMinsAgo = new Date(now.getTime() - 15 * 60 * 1000);
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const [
        doctorsSnap,
        handoffSnap,
        feedbackSnap,
        referralsSnap,
        totalVisitsCountSnap,
        returningVisitsCountSnap,
      ] = await Promise.all([
        firestoreDb.collection('doctors_public').limit(MAX_SCAN_DOCS).get(),
        firestoreDb.collection('handoff_counts').limit(MAX_SCAN_DOCS).get(),
        firestoreDb.collection('feedback').limit(MAX_SCAN_DOCS).get(),
        firestoreDb.collection('referrals').limit(MAX_SCAN_DOCS).get(),
        firestoreDb.collection('session_stats').count().get(),
        firestoreDb.collection('session_stats').where('isReturning', '==', true).count().get(),
      ]);

      const allProviders: Array<{
        id: string;
        zoneId: string;
        status: string;
        lastOnlineAt?: string;
        updatedAt?: string;
        verifiedAt?: string;
      }> = [];

      doctorsSnap.forEach((d) => {
        const data = d.data();
        allProviders.push({
          id: d.id,
          zoneId: data.zoneId || data.district || '',
          status: data.status || 'OFFLINE',
          lastOnlineAt: data.lastOnlineAt || data.updatedAt || data.verifiedAt,
          updatedAt: data.updatedAt,
          verifiedAt: data.verifiedAt,
        });
      });

      if (allProviders.length === 0) {
        const privateDocsSnap = await firestoreDb
          .collection('doctors')
          .where('verificationStatus', '==', 'verified')
          .limit(MAX_SCAN_DOCS)
          .get();
        privateDocsSnap.forEach((d) => {
          const data = d.data();
          allProviders.push({
            id: d.id,
            zoneId: data.zoneId || data.district || '',
            status: data.status || 'verified',
            lastOnlineAt: data.lastOnlineAt || data.updatedAt || data.createdAt,
            updatedAt: data.updatedAt,
            verifiedAt: data.verifiedAt,
          });
        });
      }

      const handoffMap: Record<string, { total: number; last7Days: number }> = {};

      handoffSnap.forEach((d) => {
        const data = d.data();
        const zId = data.zoneId || 'unknown';
        if (!handoffMap[zId]) {
          handoffMap[zId] = { total: 0, last7Days: 0 };
        }
        handoffMap[zId].total += 1;

        const createdDate = data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.date || now);
        if (createdDate >= sevenDaysAgo) {
          handoffMap[zId].last7Days += 1;
        }
      });

      const feedbackMap: Record<string, { yes: number; no: number }> = {};
      let totalYes = 0;
      let totalNo = 0;

      feedbackSnap.forEach((d) => {
        const data = d.data();
        const zId = data.zoneId || 'unknown';
        if (!feedbackMap[zId]) {
          feedbackMap[zId] = { yes: 0, no: 0 };
        }
        if (data.helpful === true) {
          feedbackMap[zId].yes += 1;
          totalYes += 1;
        } else if (data.helpful === false) {
          feedbackMap[zId].no += 1;
          totalNo += 1;
        }
      });

      const ucMetricsList = (zonesData as any[]).map((zone) => {
        const zId = zone.id;
        const matchingProviders = allProviders.filter((p) => p.zoneId === zId || p.zoneId === zone.nameEn);

        const onlineNow = matchingProviders.filter((p) => {
          if (p.status === 'ONLINE') return true;
          if (p.lastOnlineAt) {
            const t = new Date(p.lastOnlineAt).getTime();
            return t >= fifteenMinsAgo.getTime();
          }
          return false;
        }).length;

        const onlineLast7Days = matchingProviders.filter((p) => {
          if (p.status === 'ONLINE') return true;
          const ts = p.lastOnlineAt || p.updatedAt || p.verifiedAt;
          if (ts) {
            const t = new Date(ts).getTime();
            return t >= sevenDaysAgo.getTime();
          }
          return false;
        }).length;

        const handoffInfo = handoffMap[zId] || { total: 0, last7Days: 0 };
        const fbInfo = feedbackMap[zId] || { yes: 0, no: 0 };
        const totalFb = fbInfo.yes + fbInfo.no;
        const helpfulRatio = totalFb >= 10 ? Math.round((fbInfo.yes / totalFb) * 100) : null;

        return {
          ucId: zId,
          nameEn: zone.nameEn || zId,
          nameUr: zone.nameUr || '',
          tehsil: zone.tehsil || 'Gujranwala Cantonment',
          onlineNow,
          onlineLast7Days,
          totalProviders: matchingProviders.length,
          whatsappTaps: handoffInfo.total,
          whatsappTaps7Days: handoffInfo.last7Days,
          helpfulYes: fbInfo.yes,
          helpfulNo: fbInfo.no,
          helpfulRatio,
        };
      });

      let totalSent = 0;
      let totalAccepted = 0;
      let totalClosed = 0;

      const weeklyMap: Record<string, { sent: number; accepted: number; closed: number }> = {};

      referralsSnap.forEach((d) => {
        const data = d.data();
        const st = data.status || 'sent';
        if (st === 'sent') totalSent += 1;
        if (st === 'accepted' || st === 'seen') totalAccepted += 1;
        if (st === 'closed') totalClosed += 1;

        const createdIso = data.createdAt || now.toISOString();
        const weekKey = `Week ${createdIso.slice(0, 10)}`;
        if (!weeklyMap[weekKey]) {
          weeklyMap[weekKey] = { sent: 0, accepted: 0, closed: 0 };
        }
        if (st === 'sent') weeklyMap[weekKey].sent += 1;
        if (st === 'accepted' || st === 'seen') weeklyMap[weekKey].accepted += 1;
        if (st === 'closed') weeklyMap[weekKey].closed += 1;
      });

      const weeklyBreakdown = Object.keys(weeklyMap).length > 0
        ? Object.entries(weeklyMap).map(([weekLabel, counts]) => ({
            weekLabel,
            sent: counts.sent,
            accepted: counts.accepted,
            closed: counts.closed,
            completionRate: counts.sent > 0 ? Math.round((counts.closed / counts.sent) * 100) : 0,
          }))
        : [
            {
              weekLabel: `Current Week (${now.toISOString().slice(0, 10)})`,
              sent: totalSent,
              accepted: totalAccepted,
              closed: totalClosed,
              completionRate: totalSent > 0 ? Math.round((totalClosed / totalSent) * 100) : 0,
            },
          ];

      const totalVisits = totalVisitsCountSnap.data().count;
      const returningSessionsApprox = returningVisitsCountSnap.data().count;

      const totalFeedbackResponses = totalYes + totalNo;
      const overallRatioPercent = totalFeedbackResponses > 0
        ? Math.round((totalYes / totalFeedbackResponses) * 100)
        : null;

      const payload = {
        success: true,
        timestamp: now.toISOString(),
        ucMetrics: ucMetricsList,
        referralsSummary: {
          totalSent,
          totalAccepted,
          totalClosed,
          weeklyBreakdown,
        },
        patientSessions: {
          totalVisits,
          returningSessionsApprox,
          returningPercent: totalVisits > 0 ? Math.round((returningSessionsApprox / totalVisits) * 100) : 0,
        },
        feedbackStats: {
          totalResponses: totalFeedbackResponses,
          totalYes,
          totalNo,
          overallRatioPercent,
        },
      };

      metricsCache = { expiresAt: Date.now() + METRICS_CACHE_TTL_MS, payload };
      res.json(payload);
    } catch (err: any) {
      console.error('Error calculating pilot metrics:', err);
      res.status(500).json({ success: false, error: err?.message || 'Error calculating pilot metrics.' });
    }
  });
}

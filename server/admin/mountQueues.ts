import type { Express } from 'express';
import { createClient } from '@supabase/supabase-js';
import { readRosterEnv } from '../roster/rosterWebhook.ts';
import { sendMetaWhatsAppAlert } from '../metaWhatsAppNotification.ts';
import { sendTemplate } from '../whatsapp/cloudApi.ts';
import { createQueueAdminRouter, type ProviderStatus, type QueueStores } from './queueAdmin.ts';

type Row = Record<string, unknown>;

const byNewest = (a: Row, b: Row, key: string) => String(b[key] ?? '').localeCompare(String(a[key] ?? ''));

/**
 * /api/admin/queues — ShafiPharm orders (Firestore), Home Shifa bookings (Supabase),
 * and HBCS provider onboarding applications (Supabase).
 * Same admin token as /api/admin/roster (ROSTER_ADMIN_SECRET). Admin page: /admin/queues.
 */
export function mountQueues(app: Express) {
  const env = readRosterEnv();
  const supabase =
    env.supabaseUrl && env.serviceRoleKey
      ? createClient(env.supabaseUrl, env.serviceRoleKey, { auth: { persistSession: false } })
      : null;

  const firestore = async () => (await import('../firestoreAdmin.ts')).firestoreDb;

  const decisionTemplate = (process.env.WHATSAPP_DECISION_TEMPLATE || '').trim();

  const stores: QueueStores = {
    async listOrders(limit) {
      // No orderBy: orders written from the browser may lack serverTimestamp, and Firestore drops
      // documents missing the orderBy field. Sort in memory by createdAt (ISO string) instead.
      const snap = await (await firestore()).collection('orders').limit(500).get();
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Row) }))
        .sort((a, b) => byNewest(a, b, 'createdAt'))
        .slice(0, limit);
    },
    async getOrder(id) {
      const doc = await (await firestore()).collection('orders').doc(id).get();
      return doc.exists ? { id: doc.id, ...(doc.data() as Row) } : null;
    },
    async updateOrder(id, patch) {
      await (await firestore()).collection('orders').doc(id).update(patch);
    },
    async listBookings(limit) {
      if (!supabase) throw new Error('Supabase is not configured');
      const { data, error } = await supabase
        .from('home_shifa_bookings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw new Error(error.message);
      return (data ?? []) as Row[];
    },
    async getBooking(id) {
      if (!supabase) throw new Error('Supabase is not configured');
      const { data, error } = await supabase.from('home_shifa_bookings').select('*').eq('id', id).limit(1);
      if (error) throw new Error(error.message);
      return ((data ?? [])[0] as Row | undefined) ?? null;
    },
    async updateBooking(id, patch) {
      if (!supabase) throw new Error('Supabase is not configured');
      const { error } = await supabase.from('home_shifa_bookings').update(patch).eq('id', id);
      if (error) throw new Error(error.message);
    },
    async listProviders(limit) {
      if (!supabase) throw new Error('Supabase is not configured');
      const { data, error } = await supabase
        .from('hbcs_onboarding_queue')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw new Error(error.message);
      return (data ?? []) as Row[];
    },
    async getProvider(id) {
      if (!supabase) throw new Error('Supabase is not configured');
      const { data, error } = await supabase
        .from('hbcs_onboarding_queue')
        .select('*')
        .eq('id', id)
        .limit(1);
      if (error) throw new Error(error.message);
      return ((data ?? [])[0] as Row | undefined) ?? null;
    },
    async updateProviderReview(id: string, expectedStatus: ProviderStatus, patch: Row) {
      if (!supabase) throw new Error('Supabase is not configured');
      const { data, error } = await supabase
        .from('hbcs_onboarding_queue')
        .update(patch)
        .eq('id', id)
        .eq('verification_status', expectedStatus)
        .select('id');
      if (error) throw Object.assign(new Error(error.message), { code: error.code });
      return Array.isArray(data) && data.length > 0;
    },
    publish: {
      async savePublish(id, patch) {
        if (!supabase) throw new Error('Supabase is not configured');
        const { data, error } = await supabase
          .from('hbcs_onboarding_queue')
          .update(patch)
          .eq('id', id)
          .eq('verification_status', 'Approved')
          .select('id');
        if (error) throw new Error(error.message);
        return (data ?? []).length > 0;
      },
      async putPublicDoc(collection, docId, doc) {
        await (await firestore()).collection(collection).doc(docId).set(doc);
      },
      async deletePublicDoc(collection, docId) {
        await (await firestore()).collection(collection).doc(docId).delete();
      },
    },
    // We start this message, so cloudApi.ts checks the STOP list first.
    sendDecision: decisionTemplate
      ? async (to, bodyParams) => {
          const r = await sendTemplate({ phone: to }, decisionTemplate, 'en', bodyParams);
          return r.ok === false ? { sent: false, reason: r.reason } : { sent: true };
        }
      : undefined,
    sendWhatsApp: (to, text) => sendMetaWhatsAppAlert({ to, text }),
  };

  app.use('/api/admin/queues', createQueueAdminRouter({ adminSecret: env.adminSecret, stores }));
}

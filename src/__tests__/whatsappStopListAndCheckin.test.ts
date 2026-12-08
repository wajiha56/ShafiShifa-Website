/** SS-3: one STOP list for every message we start, and the 8:30 AM check-in. No network calls to Meta. */
import crypto from 'node:crypto';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountHoneycomb } from '../../server/honeycomb/mountHoneycomb.ts';
import { run830amCheckin, run9amDowngradeSupabase } from '../../server/honeycomb/checkinCron.ts';
import { sendMetaWhatsAppAlert } from '../../server/metaWhatsAppNotification.ts';
import { createRosterServices } from '../../server/roster/rosterWebhook.ts';
import { CHECKIN_FAILED_REPLY, CHECKIN_LATE_REPLY } from '../../server/whatsapp/checkinButton.ts';
import { sendTemplate, sendText } from '../../server/whatsapp/cloudApi.ts';
import { mountWhatsApp, type WhatsAppWebhookDeps } from '../../server/whatsapp/mountWhatsApp.ts';
import {
  createInMemoryOptOutStore,
  createSupabaseOptOutStore,
  hashOptOutRecipient,
  setDefaultOptOutStore,
} from '../../server/whatsapp/optOuts.ts';
import { buildStopReply, STOP_NOT_SAVED_REPLY } from '../../server/whatsapp/providerOnboarding.ts';
import { formatWhatsAppDeliveryNote } from '../admin/whatsappDeliveryNote.ts';

const PHONE = '923001234567';
const envBefore = { ...process.env };
let list = createInMemoryOptOutStore();
const metaOk = () => vi.fn(async () => new Response('{"messages":[{"id":"wamid.1"}]}')) as unknown as typeof fetch;

beforeEach(() => {
  process.env = {
    ...envBefore,
    META_APP_SECRET: 'app-secret',
    META_ACCESS_TOKEN: 'token',
    META_PHONE_NUMBER_ID: '111',
    META_ADMIN_WHATSAPP_TO: '923009990000',
    WHATSAPP_BOT_ENABLED: 'true',
  };
  for (const k of ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SERVICE_KEY', 'ONBOARDING_LINK_SECRET']) delete process.env[k];
  list = createInMemoryOptOutStore();
  setDefaultOptOutStore(list);
});
afterEach(() => {
  setDefaultOptOutStore(undefined);
  process.env = envBefore;
  vi.restoreAllMocks();
});

/** Posts signed messages to the real webhook and returns what it sent. */
async function webhook(messages: object[], deps: WhatsAppWebhookDeps = {}, waitFor = 1) {
  const sent: { to: unknown; body: string }[] = [];
  const app = express();
  app.use(express.json({ verify: (req, _res, buf) => void ((req as any).rawBody = buf) }));
  mountWhatsApp(app, { rosterServices: null } as any, {
    sendTextFn: async (to, body) => void sent.push({ to, body }),
    ...deps,
  });
  const server = app.listen(0);
  try {
    const raw = JSON.stringify({ entry: [{ changes: [{ value: { messages } }] }] });
    const sig = crypto.createHmac('sha256', 'app-secret').update(raw).digest('hex');
    const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api/whatsapp/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-hub-signature-256': `sha256=${sig}` },
      body: raw,
    });
    expect(res.status).toBe(200);
    if (waitFor) await vi.waitFor(() => expect(sent).toHaveLength(waitFor));
    else await new Promise((r) => setTimeout(r, 60));
    return sent;
  } finally {
    server.close();
  }
}
const text = (body: string, extra: object = { from: PHONE }) => ({ id: crypto.randomUUID(), type: 'text', text: { body }, ...extra });

describe('STOP list', () => {
  it.each(['STOP', 'بند کریں'])('%s works with sign-up off and no session, and START, JOIN and شامل lift it', async (stop) => {
    for (const start of ['START', 'JOIN', 'شامل']) {
      const [reply] = await webhook([text(stop)]);
      expect(reply).toEqual({ to: { phone: PHONE }, body: buildStopReply() });
      const fetchImpl = metaOk();
      expect(await sendText({ phone: '0300-1234567' }, 'status', { fetchImpl })).toEqual({ ok: false, reason: 'opted_out' });
      expect(fetchImpl).not.toHaveBeenCalled();
      expect((await sendText({ phone: PHONE }, 'answer', { fetchImpl, messageKind: 'direct_reply' })).ok).toBe(true);
      await webhook([text(start)]);
      expect((await sendText({ phone: PHONE }, 'status', { fetchImpl })).ok).toBe(true);
    }
  });

  it('works for a hidden number and a number outside Pakistan, and stops both ids when Meta sends both', async () => {
    await webhook([text('STOP', { from_user_id: 'PK.1' }), text('stop', { from: '447700900123' })], {}, 2);
    await webhook([text('STOP', { from: PHONE, from_user_id: 'PK.2' })]);
    for (const r of [{ bsuid: 'PK.1' }, { phone: '447700900123' }, { phone: PHONE }, { bsuid: 'PK.2' }]) {
      expect(await list.isOptedOut(r)).toEqual({ ok: true, optedOut: true });
    }
  });

  it('never says "no more messages" when the STOP was not saved', async () => {
    setDefaultOptOutStore(null);
    expect((await webhook([text('STOP')]))[0].body).toBe(STOP_NOT_SAVED_REPLY);
  });

  it('an unreadable list blocks our own messages, but not replies or alerts to our own team', async () => {
    setDefaultOptOutStore(null);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(metaOk());
    expect(await sendMetaWhatsAppAlert({ to: PHONE, text: 'order confirmed' })).toEqual({ sent: false, reason: 'opt_out_check_failed' });
    expect(spy).not.toHaveBeenCalled();
    expect(await sendMetaWhatsAppAlert({ text: 'new booking' })).toEqual({ sent: true });
    const roster = createRosterServices({ supabaseAdmin: {} as any, accessToken: 't', phoneNumberId: '1' });
    await roster.reply(PHONE, 'command done');
    await expect(roster.reply(PHONE, 'sign-up received', 'proactive')).rejects.toThrow('opt_out_check_failed');
    await expect(roster.sendButtons(PHONE, 'still sitting?', [{ id: 'a', title: 'Yes' }])).rejects.toThrow('opt_out_check_failed');
  });

  it('Supabase stores only a salted hash; a database error counts as unreadable', async () => {
    let seen = '';
    let status = 200;
    const sb = createClient('http://db.test', 'key', {
      global: { fetch: (async (u: any, init: any) => { seen += `${u} ${init?.body ?? ''}`; return new Response(status === 200 ? '[]' : '{"message":"down"}', { status }); }) as any },
    });
    const store = createSupabaseOptOutStore(sb, 'salt');
    expect(await store.optOut({ phone: PHONE })).toEqual({ ok: true });
    expect(await store.isOptedOut({ phone: PHONE })).toEqual({ ok: true, optedOut: false });
    expect(seen).toContain(hashOptOutRecipient({ phone: '0300 1234567' }, 'salt'));
    expect(seen).not.toContain('3001234567');
    status = 500;
    expect((await store.isOptedOut({ phone: PHONE })).ok).toBe(false);
    expect(await store.optOut({ phone: PHONE })).toEqual({ ok: false });
  });

  it('tells the admin to call', () => {
    expect(formatWhatsAppDeliveryNote({ sent: false, reason: 'opted_out' })).toBe('Not sent: this person sent STOP. Call them.');
  });
});

describe('8:30 check-in', () => {
  const clinic = { id: 'c1', name: 'City Care', contact_whatsapp: '0300-1234567' };
  const at = (pkt: string) => new Date(`2026-12-12T${pkt}:00+05:00`);
  const tap = (pkt: string, from = PHONE) => ({
    id: crypto.randomUUID(), from, type: 'button', timestamp: String(at(pkt).getTime() / 1000), button: { payload: 'CONFIRM_EMERALD:c1', text: 'x' },
  });
  const checkin = (pkt: string, markEmerald = vi.fn(async () => undefined)) => ({
    markEmerald, deps: { now: () => at(pkt), checkinStore: { getClinic: async () => clinic, markEmerald } },
  });

  it('a tap from the clinic at 8:45 is saved, and a STOP in the same payload still works', async () => {
    const c = checkin('08:45');
    const sent = await webhook([tap('08:45'), text('STOP', { from: '923007777777' })], c.deps, 2);
    expect(c.markEmerald).toHaveBeenCalledWith('c1', at('08:45').toISOString());
    expect(sent[0].body).toContain('City Care is marked open today');
    expect(await list.isOptedOut({ phone: '923007777777' })).toEqual({ ok: true, optedOut: true });
  });

  it('a wrong phone gets nothing; a late or early tap changes nothing', async () => {
    const wrong = checkin('08:45');
    expect(await webhook([tap('08:45', '923008888888')], wrong.deps, 0)).toEqual([]);
    expect(wrong.markEmerald).not.toHaveBeenCalled();
    for (const t of ['07:59', '12:01']) {
      const c = checkin(t);
      expect((await webhook([tap(t)], c.deps))[0].body).toBe(CHECKIN_LATE_REPLY);
      expect(c.markEmerald).not.toHaveBeenCalled();
    }
  });

  it('never says "open" when the database refused', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const c = checkin('08:45', vi.fn(async () => { throw new Error('down'); }));
    expect((await webhook([tap('08:45')], c.deps))[0].body).toBe(CHECKIN_FAILED_REPLY);
  });

  it('sends the template to pilot clinics only, in Meta number format, and counts STOP', async () => {
    await list.optOut({ phone: '923002222222' });
    const fetchImpl = metaOk();
    const row = (id: string, node_id: number, contact_whatsapp: string) => ({ id, name: `Clinic ${id}`, node_id, contact_whatsapp });
    const res = await run830amCheckin({
      templateName: 'shafi_shifa_daily_checkin',
      clinics: [row('c1', 2, '0300-1111111'), row('c2', 3, '923002222222'), row('c3', 25, '923003333333')],
      sendTemplateFn: (r, n, l, b, p, o) => sendTemplate(r, n, l, b, p, { ...o, fetchImpl }),
    });
    expect(res).toMatchObject({ total_pilot_clinics: 2, messages_sent: 1, opted_out_skipped: 1, errors: [] });
    const body = JSON.parse((fetchImpl as any).mock.calls[0][1].body);
    expect(body).toMatchObject({ to: '923001111111', type: 'template', template: { language: { code: 'en' } } });
    expect(body.template.components[1].parameters).toEqual([{ type: 'payload', payload: 'CONFIRM_EMERALD:c1' }]);
  });

  it('9:00 asks the database for rows not confirmed since 8:00 PKT, and never Crimson', async () => {
    let url = '';
    const sb = createClient('http://db.test', 'key', {
      global: { fetch: (async (u: any) => { url = decodeURIComponent(String(u)); return new Response('[{"id":"a"}]'); }) as any },
    });
    expect(await run9amDowngradeSupabase(sb, at('09:00'))).toEqual({ updatedCount: 1 });
    expect(url).toContain('live_status_color=neq.Crimson');
    expect(url.replace(/\+/g, ' ')).toContain('or=(last_confirmed_at.is.null,last_confirmed_at.lt."2026-12-12T03:00:00.000Z")');
  });

  it('no template name: the real route answers 503 and sends nothing', async () => {
    Object.assign(process.env, { CRON_SECRET: 'cron-secret', SUPABASE_URL: 'http://db.test', SUPABASE_SERVICE_ROLE_KEY: 'key' });
    delete process.env.WHATSAPP_CHECKIN_TEMPLATE;
    const app = express();
    const pass = (_req: unknown, _res: unknown, next: () => void) => next();
    mountHoneycomb(app, { apiLimiter: pass, aiLimiter: pass, strictLimiter: pass } as any);
    const server = app.listen(0);
    const spy = vi.spyOn(globalThis, 'fetch');
    try {
      const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api/cron/830am-checkin`, {
        method: 'POST', headers: { 'x-cron-secret': 'cron-secret' },
      });
      expect(res.status).toBe(503);
      expect((await res.json()).error).toContain('WHATSAPP_CHECKIN_TEMPLATE');
      expect(spy).toHaveBeenCalledTimes(1);
    } finally {
      server.close();
    }
  });
});
